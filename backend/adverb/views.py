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

    # Common example sentences to detect
    COMMON_EXAMPLES = [
        "The children ran everywhere during break.",
        "She searched downstairs for her missing toy.",
        "There were flowers growing nearby.",
        "Please stay inside during the storm.",
        "The squirrel ran across the fence."
    ]
    
    # Target adverbs we're focusing on in this lesson
    TARGET_ADVERBS = ["everywhere", "downstairs", "across", "inside", "nearby"]

    def post(self, request):
        text = request.data.get("text", "").strip()
        target_word = request.data.get("target_word", "").strip().lower()
        language_variant = request.data.get("language_variant", "british").lower()
        attempt = int(request.data.get("attempt", 1))
        
        # Get the example sentence for the current target word
        example_sentence = next((s for s in self.COMMON_EXAMPLES if target_word.lower() in s.lower()), "")
        attempt_number = request.data.get("attempt_number", 1)  # 1-based counting

        # First check if the sentence is one of our common examples
        if self._is_common_example(text.lower()):
            return Response({
                "valid": False,
                "error": f"Try another sentence using '{target_word}'",
                "grammarErrors": ["Common example detected"],
                "highlighted_words": [target_word] if target_word in text.lower() else [],
                "attempt_number": attempt_number
            }, status=status.HTTP_200_OK)

        # Perform basic validation
        basic_check = self._basic_validation(text, target_word)

        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            return Response({
                "valid": False,
                "error": "API configuration error.",
                "grammarErrors": ["API key not configured"],
                "highlighted_words": [],
                "attempt_number": attempt_number
            }, status=status.HTTP_200_OK)

        # Always call the grammar API regardless of basic validation result
        api_response = self._call_grammar_api(text, target_word, api_key, language_variant, attempt_number)
        
        if isinstance(api_response, Response):
            api_response_data = api_response.data
            # Combine basic validation with API response
            combined_response = {
                "valid": api_response_data.get("valid", False) and basic_check["valid"],
                "error": api_response_data.get("error", "") or basic_check.get("error", ""),
                "grammarErrors": list(set(basic_check.get("grammarErrors", []) + api_response_data.get("grammarErrors", []))),
                "highlighted_words": list(set(basic_check.get("highlighted_words", []) + api_response_data.get("highlighted_words", []))),
                "language_variant": language_variant,
                "attempt_number": attempt_number,
                "user_sentence": text,
                "spelling_corrections": api_response_data.get("spelling_corrections", []),
                "child_friendly_feedback": api_response_data.get("child_friendly_feedback", "") or 
                                          self._get_child_friendly_feedback(basic_check.get("grammarErrors", []))
            }
            
            if attempt_number >= 2:
                # Add example sentence instead of improved version
                combined_response["example_sentence"] = example_sentence
            
            return Response(combined_response, status=status.HTTP_200_OK)
        
        # If API call failed, return basic validation results with error status
        basic_check.update({
            "language_variant": language_variant,
            "attempt_number": attempt_number,
            "user_sentence": text,
            "spelling_corrections": [],
            "child_friendly_feedback": self._get_child_friendly_feedback(basic_check.get("grammarErrors", []))
        })
        
        if attempt_number >= 2:
            # Add example sentence instead of improved version
            basic_check["example_sentence"] = example_sentence
            
        return Response(basic_check, status=status.HTTP_200_OK)

        # Process API response
        if isinstance(api_response, Response):
            api_response_data = api_response.data

            # If API says it's valid, return success
            if api_response_data.get("valid", False):
                return Response({
                    "valid": True,
                    "error": "",
                    "grammarErrors": [],
                    "highlighted_words": [],
                    "language_variant": language_variant,
                    "attempt_number": attempt_number,
                    "user_sentence": text,
                    "spelling_corrections": [],
                    "child_friendly_feedback": "Great job! Your sentence looks good!"
                }, status=status.HTTP_200_OK)

            # Return API validation results
            return api_response

        # Fallback if API fails - assume valid if basic validation passed
        return Response({
            "valid": True,
            "error": "",
            "grammarErrors": [],
            "highlighted_words": [],
            "language_variant": language_variant,
            "attempt_number": attempt_number,
            "user_sentence": text,
            "spelling_corrections": [],
            "child_friendly_feedback": "Great job! Your sentence looks good!"
        }, status=status.HTTP_200_OK)

    def _is_common_example(self, text):
        """Check if the text matches one of our common example sentences"""
        normalized_text = text.lower().strip()
        for example in self.COMMON_EXAMPLES:
            if normalized_text == example.lower():
                return True
        return False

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

        # Check each word in the sentence for proper capitalization
        words = text.split()
        has_capitalization_errors = False
        
        # Check first word starts with capital letter
        if words and not words[0][0].isupper():
            has_capitalization_errors = True
            result["valid"] = False
            result["error"] = "Sentence must start with a capital letter."
            result["grammarErrors"].append("Capitalization error")
            result["highlighted_words"].append(words[0])
        
        # Check proper nouns and other words that should be capitalized
        for i, word in enumerate(words[1:], 1):  # Skip first word as it's already checked
            # Check if word is a proper noun (starts with capital letter after removing punctuation)
            clean_word = word.strip(".,!?;:")
            if clean_word and clean_word[0].isupper() and not clean_word.isupper():
                # Word starts with capital letter and is not an acronym, so it should be a proper noun
                pass
            elif word[0].isupper() and not word.isupper():
                # Word starts with capital letter but might be at the start of a sentence
                # Check if previous word ended with sentence-ending punctuation
                prev_word = words[i-1] if i > 0 else ""
                if prev_word and not any(prev_word.endswith(p) for p in ['.', '!', '?']):
                    has_capitalization_errors = True
                    result["valid"] = False
                    if "Capitalization error" not in result["grammarErrors"]:
                        result["grammarErrors"].append("Capitalization error")
                    result["highlighted_words"].append(word)
        
        if has_capitalization_errors and "Sentence must start with a capital letter." not in result["error"]:
            result["error"] = "Some words have incorrect capitalization."

        # Strict punctuation check - must end with .!?
        if not re.search(r'[.!?]$', text):
            result["valid"] = False
            result["error"] = "Sentence must end with proper punctuation (.!?)."
            result["grammarErrors"].append("Punctuation error")
            result["highlighted_words"].append(text[-1] if text else "")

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

    def _get_child_friendly_feedback(self, grammar_errors):
        """Generate child-friendly feedback from grammar errors"""
        feedback = []
        for err in grammar_errors:
            if "capitalization" in err.lower():
                feedback.append("Start your sentence with a capital letter!")
            elif "punctuation" in err.lower():
                feedback.append("Remember to end your sentence with a full stop!")
            elif "length" in err.lower():
                feedback.append("Try to write a longer sentence!")
            elif "word usage" in err.lower():
                feedback.append("Don't forget to use the special word!")
            elif "empty" in err.lower():
                feedback.append("Please write a sentence!")

        return " ".join(feedback) if feedback else ""

    def _get_basic_improvement(self, text, grammar_errors, target_word=''):
        """Generate a basic improvement for simple errors"""
        if not text:
            return text
            
        # Capitalize first letter if needed
        if any("capital" in err.lower() for err in grammar_errors):
            text = text[0].upper() + text[1:] if text else text
            
        # Add period if missing
        if any("punctuation" in err.lower() for err in grammar_errors):
            if not text.endswith(('.', '!', '?')):
                text = text.rstrip() + '.'
        
        # Check if we need to ensure a target adverb is present
        if any(err.lower() in ['word usage', 'missing target word'] for err in grammar_errors):
            # If we have a target word, ensure it's used
            if target_word and target_word.lower() not in text.lower():
                # Add the target word to the sentence if it's missing
                words = text.rstrip('.').split()
                # Insert the target word before the last word (before the period)
                words.insert(-1, target_word.lower())
                text = ' '.join(words) + ('.' if text.endswith('.') else '')
            
        # If no target word but we have target adverbs, ensure one is present
        elif target_word.lower() not in self.TARGET_ADVERBS and any(adv in text.lower() for adv in self.TARGET_ADVERBS):
            # If the sentence already contains a target adverb, ensure it's properly used
            pass  # No need to modify if a target adverb is already present
        elif target_word.lower() in self.TARGET_ADVERBS and target_word.lower() not in text.lower():
            # If we have a target word that's one of our focus adverbs, ensure it's used
            words = text.rstrip('.').split()
            words.insert(-1, target_word.lower())
            text = ' '.join(words) + ('.' if text.endswith('.') else '')
                
        return text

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

            3. **GRAMMAR/SPELLING**: Only flag CLEAR errors. Be lenient with creative sentences. Find the most significant error if any. Provide a child-friendly hint.
               - For spelling: error="You have a spelling mistake, try again!", grammarErrors=["Spelling"], highlight the misspelled word.
               - For grammar (e.g., subject-verb): error="Check how your words fit together!", grammarErrors=["Grammar"], highlight the incorrect verb.

            4. **IMPORTANT**: If the sentence is grammatically correct, makes sense, and uses the target word, set `valid` to true even if it's simple or creative.

            5. **Do not provide the corrected sentence or specific corrections.** Keep it simple.
            
            """
        else:
            # Second attempt: Detailed feedback with corrections
            system_prompt = f"""You are a grammar checker for a child learning {language_variant.capitalize()} English.
            Analyze the user's text and return ONLY a JSON response with this exact structure:
            {{
              "valid": true/false,
              "error": "A brief, specific error message (e.g., 'Spelling: 'exploror' should be 'explorer'). If valid, leave empty.",
              "grammarErrors": ["A detailed error description if any"],
              "highlighted_words": ["The word(s) with the error if any"],
              "spelling_corrections": [ {{"word": "misspelled", "correction": "corrected"}} ],
              "improved_version": "The user's original sentence, but fully corrected if needed, or original if already correct.",
              "language_variant": "{language_variant}"
            }}

            VALIDATION RULES:
            1. **MEANINGFUL SENTENCE CHECK**: First verify the sentence makes logical sense:
               - If nonsensical (e.g., "The tree ate a sandwich"), set `valid` to false
               - `error` should explain why it doesn't make sense (e.g., "Trees can't eat sandwiches")
               - `grammarErrors` should include "Meaning error"
               - Provide an `improved\_version` that makes logical sense while preserving the target word

            2. **BE GENEROUS**: Only flag CLEAR, significant errors. Accept creative but grammatically sound sentences.

            3. **Spelling Corrections**: Identify genuinely misspelled words. For each, add an object to the `spelling\_corrections` array.

            4. **Grammar Corrections**: Identify clear grammar errors like subject-verb agreement issues.

            5. **Improved Version**:
               - If the sentence is already correct, return it as-is
               - If there are errors, fix them while keeping the original meaning
               - Ensure proper capitalization and punctuation

            6. **IMPORTANT**: If the sentence is correct as written, set `valid` to true and return the original sentence as the improved version.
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

        # If all models fail, assume the sentence is valid since basic validation passed
        return Response({
            "valid": True,
            "error": "",
            "grammarErrors": [],
            "highlighted_words": [],
            "language_variant": language_variant,
            "attempt_number": attempt_number,
            "user_sentence": text,
            "spelling_corrections": [],
            "child_friendly_feedback": "Great job! Your sentence looks good!"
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
                "attempt_number": attempt_number,
                "user_sentence": text
            }

            # Always include spelling_corrections, even if empty
            response_data["spelling_corrections"] = result.get("spelling_corrections", [])

            # Ensure spelling_corrections is always an array of objects with word and correction
            if not isinstance(response_data["spelling_corrections"], list):
                response_data["spelling_corrections"] = []
            else:
                # Ensure each correction has the expected format
                response_data["spelling_corrections"] = [
                    corr if isinstance(corr, dict) and 'word' in corr and 'correction' in corr
                    else {'word': str(corr.get('word', '')), 'correction': str(corr.get('correction', ''))}
                    for corr in response_data["spelling_corrections"]
                ]

            # Add additional fields for second+ attempts
            if attempt_number >= 2:
                # Include improved_version if available, otherwise use original
                response_data["improved_version"] = result.get("improved_version", text)

                # Include any error details
                if "error_details" in result:
                    response_data["error_details"] = result["error_details"]

            # Add child-friendly feedback
            if response_data["valid"]:
                response_data["child_friendly_feedback"] = "Great job! Your sentence looks good!"
            else:
                response_data["child_friendly_feedback"] = self._get_child_friendly_feedback_from_api_errors(
                    result.get("grammarErrors", [])
                )

            return Response(response_data, status=status.HTTP_200_OK)

        except Exception as e:
            logger.error(f"Error processing response: {str(e)}")
            # On processing error, assume valid since basic validation passed
            return Response({
                "valid": True,
                "error": "",
                "grammarErrors": [],
                "highlighted_words": [],
                "language_variant": language_variant,
                "attempt_number": attempt_number,
                "user_sentence": text,
                "spelling_corrections": [],
                "child_friendly_feedback": "Great job! Your sentence looks good!"
            }, status=status.HTTP_200_OK)

    def _get_child_friendly_feedback_from_api_errors(self, grammar_errors):
        """Generate child-friendly feedback from API grammar errors"""
        feedback = []
        for err in grammar_errors:
            err_lower = err.lower()
            if "meaning" in err_lower:
                feedback.append("Try to make a sentence that makes sense!")
            elif "spelling" in err_lower:
                feedback.append("Check your spelling!")
            elif "word requirement" in err_lower or "use at least" in err_lower:
                feedback.append("Try to use the special word!")
            elif "punctuation" in err_lower:
                feedback.append("Remember to end your sentence with a full stop!")
            elif "capital" in err_lower:
                feedback.append("Start your sentence with a capital letter!")

        return " ".join(feedback) if feedback else "Try again!"

