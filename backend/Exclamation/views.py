from django.shortcuts import render
from dotenv import load_dotenv
from rest_framework.views import APIView
from rest_framework import status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
import os
import requests
import json
import logging
import re
import time

# Set up logging
logger = logging.getLogger(__name__)

load_dotenv()

class EmotionalSentenceCheckView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        text = request.data.get("text", "").strip()
        target_word = request.data.get("target_word", "").strip()
        language_variant = request.data.get("language_variant", "british").lower()
        attempt_number = request.data.get("attempt_number", 1)
        emotion = request.data.get("emotion", "").lower()  # New field for emotion

        # Always perform both basic validation and API call
        basic_check = self._basic_validation(text, target_word, emotion)

        api_key = os.getenv("OPENROUTER_API_KEY")
        api_error = None
        api_response_data = None
        if not api_key:
            api_error = {
                "valid": False,
                "error": "API configuration error.",
                "grammarErrors": ["API key not configured"],
                "highlighted_words": [],
                "attempt_number": attempt_number
            }
        else:
            api_response = self._call_grammar_api(text, target_word, api_key, language_variant, attempt_number, emotion)
            if isinstance(api_response, Response):
                api_response_data = api_response.data
            else:
                api_response_data = None

        # Merge feedback from both validations
        merged = {
            "valid": basic_check.get("valid", True) and (api_response_data.get("valid", True) if api_response_data else True),
            "error": "",
            "grammarErrors": [],
            "highlighted_words": [],
            "language_variant": language_variant,
            "attempt_number": attempt_number,
            "emotion": emotion
        }
        errors = []
        highlights = []

        # Collect errors from basic validation
        if not basic_check.get("valid", True):
            errors.append(basic_check.get("error", ""))
            merged["grammarErrors"].extend(basic_check.get("grammarErrors", []))
            highlights.extend(basic_check.get("highlighted_words", []))

        # Collect errors from API call
        if api_error:
            errors.append(api_error.get("error", ""))
            merged["grammarErrors"].extend(api_error.get("grammarErrors", []))
            highlights.extend(api_error.get("highlighted_words", []))
        elif api_response_data:
            if not api_response_data.get("valid", True):
                errors.append(api_response_data.get("error", ""))
            merged["grammarErrors"].extend(api_response_data.get("grammarErrors", []))
            highlights.extend(api_response_data.get("highlighted_words", []))

            # Special handling for second attempt
            if attempt_number >= 2:
                merged["user_sentence"] = text
                if "improved_version" in api_response_data and api_response_data["improved_version"]:
                    merged["improved_version"] = api_response_data["improved_version"]
                else:
                    improved = text.strip()
                    if improved and not improved[0].isupper():
                        improved = improved[0].upper() + improved[1:]
                    if improved and not re.search(r'[.!?]$', improved):
                        improved = improved + '!'
                    merged["improved_version"] = improved
                
                if not api_response_data.get("valid", True) and "grammarErrors" in api_response_data:
                    error_str = ", ".join(api_response_data["grammarErrors"])
                    if error_str and error_str not in errors:
                        errors.append(f"Still some issues: {error_str}")

                for key in ["spelling_corrections", "error_details", "child_friendly_feedback"]:
                    if key in api_response_data:
                        merged[key] = api_response_data[key]

        merged["error"] = " ".join([e for e in errors if e])
        merged["highlighted_words"] = list({h.lower() for h in highlights if h})
        return Response(merged, status=status.HTTP_200_OK)

    def _basic_validation(self, text, target_word, emotion):
        """Perform basic validation checks before calling the API"""
        result = {
            "valid": True,
            "error": "",
            "grammarErrors": [],
            "highlighted_words": []
        }

        errors = []
        
        # Get required words list from target_word
        required_words_list = []
        if target_word:
            if ',' in target_word:
                required_words_list = [word.strip().lower() for word in target_word.split(',')]
            else:
                required_words_list = [word.strip().lower() for word in target_word.split()]
            required_words_list = [word for word in required_words_list if word]

        # Check word requirement first (if we have required words)
        # Skip word requirement for exclamation activity (when target_word is empty)
        if required_words_list and len(required_words_list) >= 2 and target_word.strip():
            text_words = [word.lower().strip(".,!?") for word in text.split()]
            used_words = [word for word in required_words_list if word in text_words]
            
            if len(used_words) < 2:
                result["valid"] = False
                error_msg = f"Remember to use at least two of these words: {', '.join(required_words_list)}"
                errors.append(error_msg)
                result["grammarErrors"].append("Word requirement")
                result["error"] = " ".join(errors)
                return result

        # Check minimum word count
        words = text.split()
        if len(words) < 3:
            result["valid"] = False
            errors.append("Sentence is too short (minimum 3 words).")
            result["grammarErrors"].append("Sentence length")

        # Check for nonsensical/gibberish input
        def is_nonsensical_input(text):
            clean_text = text.strip().lower()
            words = clean_text.split()
            
            for word in words:
                # Skip very short words
                if len(word) <= 2:
                    continue
                    
                # Check for random character patterns
                # Too many consonants in a row
                if re.search(r'[bcdfghjklmnpqrstvwxyz]{4,}', word):
                    return True
                    
                # Same character repeated too many times
                if re.search(r'(.)\1{3,}', word):
                    return True
                    
                # Long words without vowels
                if len(word) > 3 and not re.search(r'[aeiou]', word):
                    return True
                    
                # Random alternating patterns
                if len(word) > 4 and re.search(r'^([bcdfghjklmnpqrstvwxyz][aeiou]){3,}$', word):
                    return True
                    
            return False

        if is_nonsensical_input(text):
            result["valid"] = False
            errors.append("Please write a meaningful sentence with real words.")
            result["grammarErrors"].append("Invalid input")
            result["highlighted_words"].extend(text.split())

        # Check if sentence starts with capital letter
        if text and not text[0].isupper():
            result["valid"] = False
            errors.append("Sentence must start with a capital letter.")
            result["grammarErrors"].append("Capitalization error")
            if len(text) > 0:
                result["highlighted_words"].append(text[0])

        # Strict punctuation check - must end with ! for emotional sentences
        if text and not re.search(r'[!]$', text):
            result["valid"] = False
            errors.append("Emotional sentence must end with an exclamation mark (!).")
            result["grammarErrors"].append("Punctuation error")
            if len(text) > 0:
                result["highlighted_words"].append(text[-1])

        # Check for emotion words if emotion is specified
        # REMOVED: Let AI handle emotion analysis instead of word-based checking
        # The AI will analyze the overall emotional tone/mood of the sentence
        
        if errors:
            result["error"] = " ".join(errors)

        return result

    def _call_grammar_api(self, text, target_word, api_key, language_variant, attempt_number, emotion):
        """Call grammar API with different prompts based on attempt number"""
        
        models_to_try = [
            "openai/gpt-4o-mini",
            "anthropic/claude-3-haiku",
            "google/gemini-flash-1.5",
            "meta-llama/llama-3.1-8b-instruct",
            "mistralai/mistral-7b-instruct"
        ]
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "GrammarCheckerApp"
        }

        required_words_list = []
        if target_word:
            if ',' in target_word:
                required_words_list = [word.strip() for word in target_word.split(',')]
            else:
                required_words_list = [word.strip() for word in target_word.split()]
            required_words_list = [word for word in required_words_list if word]

        system_prompt = ""
        if attempt_number == 1:
            # First attempt: General feedback, no direct answers
            word_requirement_rule = ""
            if required_words_list and len(required_words_list) >= 2:
                word_requirement_rule = f'2. **WORD REQUIREMENT**: The user\'s sentence MUST use at least 2 words from this list: {required_words_list}. If not, the `valid` field must be `false` and the `error` field must be "Remember to use at least two of these words: {required_words_list}". Do not check for other errors if this rule fails.\n            '
            
            system_prompt = f"""You are a grammar checker for a child learning {language_variant.capitalize()} English.
            Analyze the text and return ONLY a JSON response with this exact structure:
            {{
              "valid": true/false,
              "error": "A general hint about the error if invalid (e.g., 'Check your spelling'). Do NOT give the correction.",
              "grammarErrors": ["A single, general error type like 'Spelling' or 'Grammar'"],
              "highlighted_words": ["The word with the error"],
              "language_variant": "{language_variant}"
            }}

            VALIDATION RULES:
            1. **EMOTION CHECK**: The sentence should express {emotion} emotion. If not, set "valid": false, "error": "This doesn't sound {emotion}. Try to express {emotion} emotion!", "grammarErrors": ["Emotion"], "highlighted_words": ["words that need more emotion"].
            {word_requirement_rule}2. **GRAMMAR/SPELLING**: Find the most significant error. Provide a child-friendly hint. 
               - For spelling: error="You have a spelling mistake, try again!", grammarErrors=["Spelling"], highlight the misspelled word.
               - For grammar (e.g., subject-verb): error="Check how your words fit together!", grammarErrors=["Grammar"], highlight the incorrect verb.
            3. **EXCLAMATION MARK**: Emotional sentences must end with '!'. If missing, set "valid": false, "error": "Emotional sentences should end with an exclamation mark!", grammarErrors=["Punctuation"], highlight the last character.
            4. **Do not provide the corrected sentence or specific corrections.** Keep it simple.
            """
        else:
            # Second attempt: Detailed feedback with corrections
            system_prompt = f"""You are a grammar checker for a child learning {language_variant.capitalize()} English.
            Analyze the user's text and return ONLY a JSON response with this exact structure:
            {{
              "valid": false,
              "error": "A brief, specific error message (e.g., 'Spelling: \"exploror\" should be \"explorer\"')",
              "grammarErrors": ["Spelling: \"exploror\" should be \"explorer\"", "Grammar: \"runned\" should be \"ran\""],
              "highlighted_words": ["exploror", "runned"],
              "spelling_corrections": [{{"word": "exploror", "correction": "explorer"}}, {{"word": "runned", "correction": "ran"}}],
              "improved_version": "The explorer ran through the jungle!",
              "language_variant": "{language_variant}",
              "error_details": [
                {{
                  "type": "spelling",
                  "description": "The word 'exploror' is misspelled",
                  "correction": "explorer",
                  "highlight": "exploror"
                }},
                {{
                  "type": "grammar",
                  "description": "The verb 'runned' is incorrect",
                  "correction": "ran",
                  "highlight": "runned"
                }}
              ],
              "emotion_check": true/false,  # Whether the sentence expresses {emotion} emotion
              "emotion_feedback": "Brief explanation of emotional expression"  # Only if emotion_check=false
            }}

            VALIDATION RULES:
            1. **EMOTION CHECK**: First evaluate if the sentence expresses {emotion} emotion. If not, include:
               - "emotion_check": false
               - "emotion_feedback": "Brief explanation why it doesn't sound {emotion}"
               - Add to grammarErrors: "Emotion: [explanation]"
               - Still provide corrections for grammar/spelling issues
            
            2. **Spelling Corrections**: 
               - For each misspelled word, include in spelling_corrections array with original and corrected spelling
               - Format error message as: "Spelling: \"[misspelled]\" should be \"[correct]\""
               - Include in grammarErrors array with same format
            
            3. **Grammar Corrections**:
               - For grammar errors, describe the specific issue
               - Format as: "Grammar: [description of error]"
               - Add to error_details array with type "grammar"
            
            4. **Improved Version**:
               - Create a fully corrected version of the user's sentence
               - Fix ALL spelling and grammar errors
               - Ensure it ends with '!'
               - Make sure it expresses {emotion} emotion
               - Include emotional words if missing
            
            5. **Highlighting**:
               - Include ALL incorrect words in highlighted_words array
               - For each error, include the exact incorrect word(s) to highlight
            
            6. **Error Details**:
               - Provide detailed explanations for each error
               - Include the correct version of each mistake
               - Specify which words to highlight for each error
            """

        user_prompt = f'Analyze this text: "{text}"'

        for model in models_to_try:
            try:
                payload = {
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.1,
                    "max_tokens": 150 if attempt_number == 1 else 500,
                    "response_format": {"type": "json_object"}
                }

                response = requests.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=15
                )

                if response.status_code == 200:
                    return self._process_response(response, text, language_variant, attempt_number, emotion)
                elif response.status_code in [404, 429]:
                    continue  # Try next model
                else:
                    logger.warning(f"Model {model} returned {response.status_code}")
                    continue

            except (requests.exceptions.Timeout, requests.exceptions.RequestException) as e:
                logger.warning(f"Request failed for model {model}: {str(e)}")
                continue

        # All models failed - fall back to basic validation
        basic_check = self._basic_validation(text, target_word, emotion)
        if not basic_check["valid"]:
            basic_check["attempt_number"] = attempt_number
            return Response(basic_check, status=status.HTTP_200_OK)
            
        return Response({
            "valid": True,
            "error": "Grammar service unavailable - basic validation passed",
            "grammarErrors": [],
            "highlighted_words": [],
            "language_variant": language_variant,
            "attempt_number": attempt_number,
            "emotion": emotion
        }, status=status.HTTP_200_OK)

    def _process_response(self, response, text, language_variant, attempt_number, emotion):
        """Process and validate the API response"""
        try:
            data = response.json()
            content = data["choices"][0]["message"]["content"].strip()

            # Clean JSON content
            if content.startswith("```json"):
                content = content[7:-3].strip()
            elif content.startswith("```"):
                content = content[3:-3].strip()

            result = json.loads(content)

            # Base response structure
            response_data = {
                "valid": result.get("valid", False),
                "error": result.get("error", ""),
                "grammarErrors": result.get("grammarErrors", []),
                "highlighted_words": [word.lower() for word in result.get("highlighted_words", []) if word],
                "language_variant": language_variant,
                "attempt_number": attempt_number,
                "emotion": emotion
            }

            # Add additional fields for second+ attempts
            if attempt_number >= 2:
                if "spelling_corrections" in result:
                    response_data["spelling_corrections"] = result["spelling_corrections"]
                if "improved_version" in result and result["improved_version"]:
                    response_data["improved_version"] = result["improved_version"]
                else:
                    improved = text.strip()
                    if improved and not improved[0].isupper():
                        improved = improved[0].upper() + improved[1:]
                    if improved and not re.search(r'[!]$', improved):
                        improved = improved + '!'
                    response_data["improved_version"] = improved
                if "error_details" in result:
                    response_data["error_details"] = result["error_details"]
                if "emotion_check" in result:
                    response_data["emotion_check"] = result["emotion_check"]
                if "emotion_feedback" in result:
                    response_data["emotion_feedback"] = result["emotion_feedback"]

                # Add a child-friendly feedback summary for the second attempt
                feedback = []
                for err in result.get("grammarErrors", []):
                    if "spelling" in err.lower():
                        feedback.append("Check your spelling!")
                    elif "subject-verb agreement" in err.lower() or "subject-verb" in err.lower():
                        feedback.append("Make sure your verb matches the subject!")
                    elif "article" in err.lower():
                        feedback.append("Don't forget 'a', 'an', or 'the'!")
                    elif "word requirement" in err.lower() or "use at least" in err.lower():
                        feedback.append("Try to use more of the special words!")
                    elif "punctuation" in err.lower():
                        feedback.append("Remember to end your sentence with an exclamation mark!")
                    elif "capital" in err.lower():
                        feedback.append("Start your sentence with a big letter!")
                    elif "emotion" in err.lower():
                        feedback.append(f"Try to sound more {emotion}!")
                
                if not feedback:
                    feedback.append("Great try! Keep going!")
                response_data["child_friendly_feedback"] = " ".join(feedback)

            return Response(response_data, status=status.HTTP_200_OK)

        except Exception as e:
            logger.error(f"Error processing response: {str(e)}")
            return Response({
                "valid": True,  # Assume valid on processing error
                "error": "Error processing response - basic validation passed",
                "grammarErrors": [],
                "highlighted_words": [],
                "language_variant": language_variant,
                "attempt_number": attempt_number,
                "emotion": emotion
            }, status=status.HTTP_200_OK)