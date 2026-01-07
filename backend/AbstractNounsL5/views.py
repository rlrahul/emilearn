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

# Set up logging
logger = logging.getLogger(__name__)

load_dotenv()

class AbstractNounsL5(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        self.request = request  # Store request for use in other methods
        user_answer = request.data.get("user_answer", "").strip()
        target_word = request.data.get("target_word", "").strip()
        sentence = request.data.get("sentence", "").strip()
        language_variant = request.data.get("language_variant", "british").lower()
        attempt_number = request.data.get("attempt_number", 1)
        

        # Basic validation
        basic_check = self._basic_validation(user_answer)
        
        # API call for context and grammar checking
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            return Response({
                "valid": False,
                "error": "API configuration error.",
                "attempt_number": attempt_number
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        # Call the grammar and context API
        api_response = self._call_grammar_api(
            user_answer, target_word, sentence, api_key, language_variant, attempt_number
        )
        
        # Merge results
        merged_result = self._merge_results(basic_check, api_response, attempt_number)
        
        return Response(merged_result, status=status.HTTP_200_OK)

    def _basic_validation(self, text):
        """Perform basic validation checks"""
        result = {
            "valid": True,
            "errors": []
        }
        
        if not text:
            result["valid"] = False
            result["errors"].append("Please write your answer.")
            return result
        
        # Check minimum word count (at least 5 words for explanation)
        words = text.split()
        if len(words) < 5:
            result["valid"] = False
            result["errors"].append("Your explanation needs at least 5 words.")
        
        # Check capitalization
        if text and not text[0].isupper():
            result["valid"] = False
            result["errors"].append("Start your sentence with a capital letter.")
        
        # Check punctuation
        if text and not re.search(r'[.!?]$', text):
            result["valid"] = False
            result["errors"].append("End your sentence with proper punctuation (.!?).")
        
        return result

    def _call_grammar_api(self, text, target_word, sentence, api_key, language_variant, attempt_number):
        """Call grammar API with context checking"""
        
        models_to_try = [
            "openai/gpt-4o-mini",
            "anthropic/claude-3-haiku",
            "google/gemini-flash-1.5",
            "meta-llama/llama-3.1-8b-instruct"
        ]
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "AbstractNounsApp"
        }

        # Different prompts for first and second attempts
        if attempt_number == 1:
            system_prompt = f"""You are a friendly grammar checker for children learning {language_variant.capitalize()} English.
            
            The child read this sentence: "{sentence}"
            The abstract noun in focus is: "{target_word}"
            The child was asked: "What does {target_word} mean in this sentence?"
            The child's answer: "{text}"
            
            Analyze the child's answer and identify:
            1. Words that are misspelled (return exact words as they appear)
            2. First word if not capitalized
            3. Proper nouns that should be capitalized
            4. Grammar errors with specific words
            5. Whether the answer explains the correct abstract noun ({target_word})
            
            Return ONLY a JSON response:
            {{
              "valid": true/false,
              "error": "Brief, encouraging feedback for the child",
              "context_correct": true/false,
              "errors_list": [
                {{"type": "spelling", "word": "mispeled", "description": "Spelling: 'mispeled' should be 'misspelled'"}},
                {{"type": "capitalization", "word": "monday", "description": "Capitalization: 'monday' should be 'Monday'"}},
                {{"type": "first_word", "word": "the", "description": "First letter of the first word should be capitalized: 'the' should be 'The'"}},
                {{"type": "grammar", "word": "runned", "description": "Grammar: 'runned' should be 'ran'"}},
                {{"type": "context", "description": "Remember to explain what '{target_word}' means"}}
              ],
              "highlighted_words": ["list of words to highlight - exact as they appear in text"]
            }}
            
            For highlighted_words, include **every** word that:
- Is misspelled
- Begins the sentence and is not capitalized
- Is a proper noun and not capitalized
- Has grammar issues
- Appears in the errors_list
Ensure you do not skip any. Add all such words to "highlighted_words", even if there are more than three.:
Keep feedback friendly and encouraging for children."""
        else:
            # Second attempt - more detailed feedback
            system_prompt = f"""You are a friendly grammar checker for children learning {language_variant.capitalize()} English.
            
            The child read this sentence: "{sentence}"
            The abstract noun in focus is: "{target_word}"
            The child was asked: "What does {target_word} mean in this sentence?"
            The child's answer: "{text}"
            
            This is their second attempt. Provide detailed feedback with all errors.
            
            Return ONLY a JSON response:
            {{
              "valid": true/false,
              "error": "Specific feedback about what's wrong",
              "context_correct": true/false,
              "errors_list": [
                {{"type": "spelling", "word": "mispeled", "description": "Spelling: 'mispeled' should be 'misspelled'"}},
                {{"type": "capitalization", "word": "monday", "description": "Capitalization: 'monday' should be 'Monday'"}},
                {{"type": "first_word", "word": "the", "description": "First letter of the first word should be capitalized: 'the' should be 'The'"}},
                {{"type": "grammar", "word": "runned", "description": "Grammar: 'runned' should be 'ran'"}},
                {{"type": "punctuation", "description": "Missing punctuation at the end"}},
                {{"type": "context", "description": "Remember to explain what '{target_word}' means"}}
              ],
              "highlighted_words": ["list of words to highlight - exact as they appear in text"],
              "suggested_answer": "A simple, child-appropriate example answer about {target_word}",
              "encouragement": "An encouraging message for the child"
            }}"""

        user_prompt = f'Check this answer: "{text}"'

        for model in models_to_try:
            try:
                payload = {
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.3,
                    "max_tokens": 500,
                    "response_format": {"type": "json_object"}
                }

                response = requests.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=15
                )

                if response.status_code == 200:
                    return self._process_api_response(response, attempt_number)
                elif response.status_code in [404, 429]:
                    continue
                else:
                    logger.warning(f"Model {model} returned {response.status_code}")
                    continue

            except Exception as e:
                logger.warning(f"Request failed for model {model}: {str(e)}")
                continue

        logger.warning("All models failed, using fallback")

        # Fallback response
        return {
            "valid": True,
            "error": "Good try! Keep practicing.",
            "context_correct": True,
            "grammar_issues": [],
            "spelling_errors": []
        }

    def _process_api_response(self, response, attempt_number):
        """Process API response"""
        try:
            data = response.json()
            content = data["choices"][0]["message"]["content"].strip()
            
            
            # Clean JSON
            if content.startswith("```json"):
                content = content[7:-3].strip()
            elif content.startswith("```"):
                content = content[3:-3].strip()
            
            return json.loads(content)
            
        except Exception as e:
            logger.error(f"Error processing response: {str(e)}")
            return {
                "valid": True,
                "error": "Good effort!",
                "context_correct": True,
                "grammar_issues": [],
                "spelling_errors": []
            }

    def _merge_results(self, basic_check, api_response, attempt_number):
        """Merge basic validation and API results"""
        
        # Get the user's answer text from the request
        user_answer = self.request.data.get("user_answer", "")
        
        # Determine overall validity
        # Only mark as invalid if the core context is incorrect or if the API found errors.
        # Minor basic errors like capitalization or punctuation will not set 'valid' to false.
        is_api_valid = api_response.get("valid", True)
        is_context_correct = api_response.get("context_correct", True)
        
        # The answer is valid if the context is correct and the API didn't flag it as invalid.
        # This handles cases where the user has minor errors but the core meaning is right.
        valid = is_context_correct and is_api_valid
        
        # Prepare the result dictionary
        result = {
            "valid": valid,
            "attempt_number": attempt_number,
            "error": "",
            "highlighted_words": [],
            "errors_list": []
        }
        
        # Collect all errors
        errors = []
        errors_list = []
        highlighted_words = []
        
        # Add basic validation errors
        if not basic_check["valid"]:
            for error in basic_check.get("errors", []):
                if "capital letter" in error.lower():
                    # Get first word
                    words = user_answer.split()
                    if words:
                        first_word = words[0]
                        highlighted_words.append(first_word)
                        errors_list.append({
                            "type": "first_word",
                            "word": first_word,
                            "description": f"First letter of the first word should be capitalized: '{first_word}' should be '{first_word.capitalize()}'"
                        })
                elif "punctuation" in error.lower():
                    errors_list.append({
                        "type": "punctuation",
                        "description": "Missing punctuation at the end (.!?)"
                    })
                errors.append(error)
        
        # Add API errors
        if api_response.get("errors_list"):
            errors_list.extend(api_response["errors_list"])
            
        # Add highlighted words from API
        if api_response.get("highlighted_words"):
            highlighted_words.extend(api_response["highlighted_words"])
        
        # Remove duplicates from highlighted words
        result["highlighted_words"] = list(set(highlighted_words))
        result["errors_list"] = errors_list
        
        # Build a more specific error message based on the new logic
        if not valid:
            if not is_context_correct:
                result["error"] = f"Your answer needs to explain the meaning of '{self.request.data.get('target_word')}'."
            else:
                # This case is when the API response is invalid due to other grammar issues
                # and the context is correct.
                error_descriptions = [err.get("description", "") for err in errors_list if err.get("description")]
                result["error"] = " ".join(error_descriptions) if error_descriptions else "Something is not quite right. Keep practicing!"
        else:
            # If the answer is conceptually correct, provide positive feedback
            result["error"] = "Excellent explanation! Well done! 🌟"
            
            # Add a gentle reminder for minor errors
            if errors_list:
                minor_errors = [err for err in errors_list if err['type'] in ["first_word", "punctuation"]]
                if minor_errors:
                    result["error"] += "\n\n(Remember to check your capitalization and punctuation!)"
        
        # Add additional fields for second attempt
        if attempt_number >= 2:
            if api_response.get("suggested_answer"):
                result["suggested_answer"] = api_response["suggested_answer"]
            if api_response.get("encouragement"):
                result["encouragement"] = api_response["encouragement"]
        
        return result