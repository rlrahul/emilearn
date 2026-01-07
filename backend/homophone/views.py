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
        target_word = request.data.get("target_word", "").strip().lower()
        language_variant = request.data.get("language_variant", "british").lower()
        attempt_number = request.data.get("attempt_number", 1)  # 1-based counting

        # Always perform both basic validation and API call
        basic_check = self._basic_validation(text, target_word)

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
            api_response = self._call_grammar_api(text, target_word, api_key, language_variant, attempt_number)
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
        merged["highlighted_words"] = list(set(highlights)) # Remove duplicates
        return Response(merged, status=status.HTTP_200_OK)

    def _basic_validation(self, text, target_word):
        """Perform basic validation checks before calling the API"""
        result = {
            "valid": True,
            "error": "",
            "grammarErrors": [],
            "highlighted_words": []
        }

        if not text:
            result["valid"] = False
            result["error"] = "Please write a sentence."
            result["grammarErrors"].append("Empty sentence")
            return result

        # Check if sentence starts with capital letter
        if not text[0].isupper():
            result["valid"] = False
            result["error"] = "Sentence must start with a capital letter."
            result["grammarErrors"].append("Capitalization error")
            if len(text) > 0:
                result["highlighted_words"].append(text[0])

        # Strict punctuation check - must end with .!?
        if not re.search(r'[.!?]$', text):
            result["valid"] = False
            result["error"] = "Sentence must end with proper punctuation (.!?)."
            result["grammarErrors"].append("Punctuation error")
            if len(text) > 0:
                result["highlighted_words"].append(text[-1])  # Highlight last character

        # Check minimum word count
        words = text.split()
        if len(words) < 3:
            result["valid"] = False
            result["error"] = "Sentence is too short (minimum 3 words)."
            result["grammarErrors"].append("Sentence length")
            return result

        # Check target word is used if specified
        if target_word and target_word.lower() not in text.lower():
            result["valid"] = False
            result["error"] = f"Target word '{target_word}' not used in sentence."
            result["grammarErrors"].append("Word usage")
            return result

        return result

    def _call_grammar_api(self, text, target_word, api_key, language_variant, attempt_number):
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

        system_prompt = ""
        if attempt_number == 1:
            # First attempt: General feedback, no direct answers
            system_prompt = f"""You are a grammar checker for a child learning {language_variant.capitalize()} English.
            Analyze the text and return ONLY a JSON response with this exact structure:
            {{
              "valid": true/false,
              "error": "A general hint about the error if invalid (e.g., 'Check your spelling'). Do NOT give the correction.",
              "grammarErrors": ["A single, general error type like 'Spelling' or 'Grammar' or 'Meaning'"],
              "highlighted_words": ["The word with the error"],
              "language_variant": "{language_variant}"
            }}

            VALIDATION RULES:
            1. **WORD REQUIREMENT**: The user's sentence MUST use the target word: '{target_word}'. If not, the `valid` field must be `false` and the `error` field must be "Remember to use the word: {target_word}". Do not check for other errors if this rule fails.
            
            2. **MEANINGFUL SENTENCE**: The sentence must make logical sense and be meaningful. Check for:
               - Logical consistency (e.g., "The tree ate a sandwich" is illogical)
               - Contextually appropriate word usage
               - Complete thoughts (not just random words)
               If the sentence doesn't make sense, set `valid` to false, `error` to "Try to make a sentence that makes sense", and `grammarErrors` to ["Meaning"]
            
            3. **GRAMMAR/SPELLING**: Find the most significant error. Provide a child-friendly hint. 
               - For spelling: error="You have a spelling mistake, try again!", grammarErrors=["Spelling"], highlight the misspelled word.
               - For grammar (e.g., subject-verb): error="Check how your words fit together!", grammarErrors=["Grammar"], highlight the incorrect verb.
            
            4. **Do not provide the corrected sentence or specific corrections.** Keep it simple.
            """
        else:
            # Second attempt: Detailed feedback with corrections
            system_prompt = f"""You are a grammar checker for a child learning {language_variant.capitalize()} English.
            Analyze the user's text and return ONLY a JSON response with this exact structure:
            {{
              "valid": false,
              "error": "A brief, specific error message (e.g., 'Spelling: exploror should be explorer')",
              "grammarErrors": ["A detailed error description"],
              "highlighted_words": ["The word(s) with the error"],
              "spelling_corrections": [ {{"word": "misspelled", "correction": "corrected"}} ],
              "improved_version": "The user's original sentence, but fully corrected.",
              "language_variant": "{language_variant}"
            }}

            VALIDATION RULES:
            1. **MEANINGFUL SENTENCE CHECK**: First verify the sentence makes logical sense:
               - If nonsensical (e.g., "The tree ate a sandwich"), set `valid` to false
               - `error` should explain why it doesn't make sense (e.g., "Trees can't eat sandwiches")
               - `grammarErrors` should include "Make sense on the sentence
               
               "
               - Provide an `improved_version` that makes logical sense while preserving the target word
            
            2. **Analyze User's Sentence**: Base all corrections on the sentence the user provided.
            
            3. **Spelling Corrections**: Identify all misspelled words. For each, add an object to the `spelling_corrections` array with the original word and the correction.
            
            4. **Grammar Corrections**: Identify grammar errors like subject-verb agreement.
            
            5. **Improved Version**: YOU MUST take the user's original sentence and:
               - Fix any meaning issues to make it logical
               - Correct all spelling and grammar errors
               - Ensure it starts with a capital letter and ends with proper punctuation
               - If you cannot find any specific errors, return the original sentence with corrected capitalization and punctuation
            
            6. **Error Messages**: The `error` and `grammarErrors` fields should clearly explain the main mistake.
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
        basic_check = self._basic_validation(text, target_word)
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
                "highlighted_words": result.get("highlighted_words", []),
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
                    if "meaning" in err.lower():
                        feedback.append("Try to make a sentence that makes sense!")
                    elif "spelling" in err.lower():
                        feedback.append("Check your spelling!")
                    elif "subject-verb agreement" in err.lower() or "subject-verb" in err.lower():
                        feedback.append("Make sure your verb matches the subject!")
                    elif "article" in err.lower():
                        feedback.append("Don't forget 'a', 'an', or 'the'!")
                    elif "word requirement" in err.lower() or "use at least" in err.lower():
                        feedback.append("Try to use the special word!")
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