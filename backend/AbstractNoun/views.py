from django.shortcuts import render

# Create your views here.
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

class GrammarCheckView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        text = request.data.get("text", "").strip()
        target_word = request.data.get("target_word", "").strip()
        language_variant = request.data.get("language_variant", "british").lower()
        attempt_number = request.data.get("attempt_number", 1)  # 1-based counting
        example_sentence = request.data.get("example_sentence", ).strip()

        # Always perform both basic validation and API call
        basic_check = self._basic_validation(text, target_word, example_sentence)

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
            api_response = self._call_grammar_api(text, target_word, api_key, language_variant, attempt_number, example_sentence)
            # _call_grammar_api returns a DRF Response, extract data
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
            "attempt_number": attempt_number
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
                        improved = improved + '.'
                    merged["improved_version"] = improved
                
                # Ensure grammar errors from the API response are included in the main error message for the second attempt
                if not api_response_data.get("valid", True) and "grammarErrors" in api_response_data:
                    error_str = ", ".join(api_response_data["grammarErrors"])
                    if error_str and error_str not in errors:
                        errors.append(f"Still some issues: {error_str}")

                for key in ["spelling_corrections", "error_details", "child_friendly_feedback"]:
                    if key in api_response_data:
                        merged[key] = api_response_data[key]

        merged["error"] = " ".join([e for e in errors if e])
        merged["highlighted_words"] = list({h.lower() for h in highlights if h})  # Normalize case and remove empty/None
        return Response(merged, status=status.HTTP_200_OK)

    def _basic_validation(self, text, target_word, example_sentence=""):
        """Perform basic validation checks before calling the API"""
        result = {
            "valid": True,
            "error": "",
            "grammarErrors": [],
            "highlighted_words": []
        }

        errors = []
        
        # Check if user copied the example sentence
        if example_sentence and text.lower().strip() == example_sentence.lower().strip():
            result["valid"] = False
            error_msg = "This is the given example. Write your own sentence using the given word."
            errors.append(error_msg)
            result["grammarErrors"].append("Example copied")
            result["error"] = " ".join(errors)
            return result  # Return early if user copied example
        
        # Get required words list from target_word
        required_words_list = []
        if target_word:
            if ',' in target_word:
                required_words_list = [word.strip().lower() for word in target_word.split(',')]
            else:
                required_words_list = [word.strip().lower() for word in target_word.split()]
            required_words_list = [word for word in required_words_list if word]

        # Check word requirement first (if we have required words)
        if required_words_list:
            text_words = [word.lower().strip(".,!?") for word in text.split()]
            used_words = [word for word in required_words_list if word in text_words]
            
            if len(used_words) == 0:
                result["valid"] = False
                error_msg = f"Remember to use the given word: {', '.join(required_words_list)}"
                errors.append(error_msg)
                result["grammarErrors"].append("Word requirement")
                result["error"] = " ".join(errors)
                return result  # Return early if word requirement fails

        # Rest of the basic validation checks (only if word requirement passed)
        # Check minimum word count
        words = text.split()
        if len(words) < 3:
            result["valid"] = False
            errors.append("Sentence is too short (minimum 3 words).")
            result["grammarErrors"].append("Sentence length")

        # Check if sentence starts with capital letter
        if text and not text[0].isupper():
            result["valid"] = False
            errors.append("Sentence must start with a capital letter.")
            result["grammarErrors"].append("Capitalization error")
            if len(text) > 0:
                result["highlighted_words"].append(text[0])

        # Strict punctuation check - must end with .!?
        if text and not re.search(r'[.!?]$', text):
            result["valid"] = False
            errors.append("Sentence must end with proper punctuation (.!?).")
            result["grammarErrors"].append("Punctuation error")
            if len(text) > 0:
                result["highlighted_words"].append(text[-1])  # Highlight last character

        if errors:
            result["error"] = " ".join(errors)

        return result

    def _call_grammar_api(self, text, target_word, api_key, language_variant, attempt_number, example_sentence=""):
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
            1. **MEANINGFUL CHECK**: First check if the sentence makes logical sense. If not, set "valid": false, "error": "This doesn't make sense. Try to form a proper sentence.", "grammarErrors": ["Meaning"], "meaningful": false. Skip other checks if this fails.
            2. **WORD REQUIREMENT**: The user's sentence MUST use the given abstract noun from this list: {required_words_list}. If not, the `valid` field must be `false` and the `error` field must be "Remember to use the given word: {required_words_list}". Do not check for other errors if this rule fails.
            3. **GRAMMAR/SPELLING**: Find the most significant error. Provide a child-friendly hint. 
               - For spelling: error="You have a spelling mistake, try again!", grammarErrors=["Spelling"], highlight the misspelled word.
               - For grammar (e.g., subject-verb): error="Check how your words fit together!", grammarErrors=["Grammar"], highlight the incorrect verb.
            4. **Do not provide the corrected sentence or specific corrections.** Keep it simple.
            
            MEANINGFULNESS GUIDELINES:
            - The sentence should have a clear subject and predicate
            - The words should relate to each other logically
            - Nonsensical combinations like "The sky is green" are acceptable if grammatically correct
            - Random word strings like "Dog table happy run" are not meaningful
            - Sentences that contradict basic facts like "Water is dry" are not meaningful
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
              "improved_version": "The explorer ran through the jungle.",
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
              "meaningful": true/false,  # Whether the original sentence made logical sense
              "meaningfulness_feedback": "Brief explanation of why sentence is/isn't meaningful"  # Only if meaningful=false
            }}

            VALIDATION RULES:
            1. **MEANINGFUL CHECK**: First evaluate if the original sentence makes logical sense. If not, include:
               - "meaningful": false
               - "meaningfulness_feedback": "Brief explanation why it doesn't make sense"
               - Add to grammarErrors: "Meaning: [explanation]"
               - Still provide corrections for grammar/spelling issues if possible
            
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
               - Maintain the original meaning as much as possible
               - If original wasn't meaningful, make the improved version meaningful
            
            5. **Highlighting**:
               - Include ALL incorrect words in highlighted_words array
               - For each error, include the exact incorrect word(s) to highlight
            
            6. **Error Details**:
               - Provide detailed explanations for each error
               - Include the correct version of each mistake
               - Specify which words to highlight for each error

            MEANINGFULNESS GUIDELINES:
            - The sentence should have a clear subject and predicate
            - The words should relate to each other logically
            - Nonsensical combinations like "The sky is green" are acceptable if grammatically correct
            - Random word strings like "Dog table happy run" are not meaningful
            - Sentences that contradict basic facts like "Water is dry" are not meaningful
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
                    return self._process_response(response, text, language_variant, attempt_number)
                elif response.status_code in [404, 429]:
                    continue  # Try next model
                else:
                    logger.warning(f"Model {model} returned {response.status_code}")
                    continue

            except (requests.exceptions.Timeout, requests.exceptions.RequestException) as e:
                logger.warning(f"Request failed for model {model}: {str(e)}")
                continue

        # All models failed - fall back to basic validation
        basic_check = self._basic_validation(text, target_word, example_sentence)
        if not basic_check["valid"]:
            basic_check["attempt_number"] = attempt_number
            return Response(basic_check, status=status.HTTP_200_OK)
            
        return Response({
            "valid": True,
            "error": "Grammar service unavailable - basic validation passed",
            "grammarErrors": [],
            "highlighted_words": [],
            "language_variant": language_variant,
            "attempt_number": attempt_number
        }, status=status.HTTP_200_OK)

    def _process_response(self, response, text, language_variant, attempt_number):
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
                "attempt_number": attempt_number
            }

            # Add additional fields for second+ attempts
            if attempt_number >= 2:
                if "spelling_corrections" in result:
                    response_data["spelling_corrections"] = result["spelling_corrections"]
                if "improved_version" in result and result["improved_version"]:
                    response_data["improved_version"] = result["improved_version"]
                else:
                    # Signal to the frontend that the AI correction failed
                    response_data["improved_version"] = ""
                if "error_details" in result:
                    response_data["error_details"] = result["error_details"]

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
                        feedback.append("Remember to end your sentence with a period, question mark, or exclamation mark!")
                    elif "capital" in err.lower():
                        feedback.append("Start your sentence with a big letter!")
                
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
                "attempt_number": attempt_number
            }, status=status.HTTP_200_OK)