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

# Set up logging
logger = logging.getLogger(__name__)

load_dotenv()

class AbstractNounsL6(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        self.request = request  # Store request for use in other methods
        user_answer = request.data.get("user_answer", "").strip()
        original_paragraph = request.data.get("original_paragraph", "").strip()
        weak_nouns = request.data.get("weak_nouns", [])  # List of weak nouns to replace
        word_bank = request.data.get("word_bank", [])  # List of available stronger nouns
        language_variant = request.data.get("language_variant", "british").lower()
        attempt_number = request.data.get("attempt_number", 1)

        # Basic validation
        basic_check = self._basic_validation(user_answer, original_paragraph, weak_nouns, word_bank)
        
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
            user_answer, original_paragraph, weak_nouns, word_bank, 
            api_key, language_variant, attempt_number
        )
        
        # Merge results
        merged_result = self._merge_results(basic_check, api_response, attempt_number)
        
        return Response(merged_result, status=status.HTTP_200_OK)

    def _basic_validation(self, text, original, weak_nouns, word_bank):
        """Perform basic validation checks"""
        result = {
            "valid": True,
            "errors": []
        }
        
        if not text:
            result["valid"] = False
            result["errors"].append("Please rewrite the paragraph.")
            return result
        
        # Check if user replaced all weak nouns
        text_lower = text.lower()
        for weak_noun in weak_nouns:
            if weak_noun.lower() in text_lower:
                result["valid"] = False
                result["errors"].append(f"You still have '{weak_noun}' in your paragraph. Replace it with a stronger word.")
        
        # Check if user used words from the word bank
        words_used = []
        for word in word_bank:
            if word.lower() in text_lower:
                words_used.append(word)
        
        if len(words_used) < len(weak_nouns):
            result["valid"] = False
            result["errors"].append(f"Use at least {len(weak_nouns)} words from the word bank.")
        
        # Check basic grammar
        if text and not text[0].isupper():
            result["valid"] = False
            result["errors"].append("Start your sentence with a capital letter.")
        
        if text and not re.search(r'[.!?]$', text):
            result["valid"] = False
            result["errors"].append("End your sentence with proper punctuation.")
        
        return result

    def _call_grammar_api(self, text, original, weak_nouns, word_bank, api_key, language_variant, attempt_number):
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
            
            The child is doing an exercise to replace weak abstract nouns with stronger ones.
            
            Original paragraph: "{original}"
            Weak nouns to replace: {weak_nouns}
            Word bank available: {word_bank}
            Child's rewritten paragraph: "{text}"
            
            Analyze if the child:
            1. Successfully replaced all weak nouns with stronger ones from the word bank
            2. Maintained the meaning and flow of the paragraph
            3. Used proper grammar and spelling
            4. Made appropriate word choices from the word bank
            
            Return ONLY a JSON response:
            {{
              "valid": true/false,
              "error": "Brief, encouraging feedback for the child",
              "replacements_made": {{"old_word": "new_word"}},
              "replacements_missed": ["list of weak nouns still in text"],
              "errors_list": [
                {{"type": "replacement", "description": "You still need to replace 'bad' with a stronger word"}},
                {{"type": "word_choice", "description": "'guilt' doesn't fit well here - try 'kindness' instead"}},
                {{"type": "spelling", "word": "misspeled", "description": "Check your spelling"}},
                {{"type": "grammar", "description": "Grammar issue description"}}
              ],
              "highlighted_words": ["words to highlight"]
            }}"""
        else:
            # Second attempt - more detailed feedback
            system_prompt = f"""You are a friendly grammar checker for children learning {language_variant.capitalize()} English.
            
            This is their second attempt at replacing weak abstract nouns.
            
            Original paragraph: "{original}"
            Weak nouns to replace: {weak_nouns}
            Word bank available: {word_bank}
            Child's rewritten paragraph: "{text}"
            
            Provide detailed feedback.
            
            Return ONLY a JSON response:
            {{
              "valid": true/false,
              "error": "Specific feedback about what's wrong",
              "replacements_made": {{"old_word": "new_word"}},
              "replacements_missed": ["list of weak nouns still in text"],
              "errors_list": [
                {{"type": "replacement", "description": "Detailed feedback"}},
                {{"type": "word_choice", "description": "Detailed feedback"}},
                {{"type": "spelling", "word": "word", "description": "Detailed feedback"}},
                {{"type": "grammar", "description": "Detailed feedback"}}
              ],
              "highlighted_words": ["words to highlight"],
              "suggested_answer": "A well-rewritten version of the paragraph",
              "encouragement": "An encouraging message for the child"
            }}"""

        user_prompt = f'Check this rewritten paragraph: "{text}"'

        for model in models_to_try:
            try:
                payload = {
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.3,
                    "max_tokens": 400,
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

        # Fallback response
        return {
            "valid": True,
            "error": "Good try! Keep practicing.",
            "replacements_made": {},
            "replacements_missed": [],
            "errors_list": []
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
                "replacements_made": {},
                "replacements_missed": [],
                "errors_list": []
            }

    def _merge_results(self, basic_check, api_response, attempt_number):
        """Merge basic validation and API results"""
        
        # Start with API response as base
        result = {
            "valid": basic_check["valid"] and api_response.get("valid", True),
            "attempt_number": attempt_number,
            "error": "",
            "highlighted_words": [],
            "errors_list": [],
            "replacements_made": api_response.get("replacements_made", {}),
            "replacements_missed": api_response.get("replacements_missed", [])
        }
        
        # Collect all errors
        errors = []
        errors_list = []
        highlighted_words = []
        
        # Add basic validation errors
        if not basic_check["valid"]:
            for error in basic_check.get("errors", []):
                errors.append(error)
                if "still have" in error:
                    # Extract the weak noun that wasn't replaced
                    import re
                    match = re.search(r"'([^']+)'", error)
                    if match:
                        word = match.group(1)
                        highlighted_words.append(word)
                        errors_list.append({
                            "type": "replacement",
                            "description": error
                        })
                elif "word bank" in error.lower():
                    errors_list.append({
                        "type": "word_choice",
                        "description": error
                    })
                else:
                    errors_list.append({
                        "type": "general",
                        "description": error
                    })
        
        # Add API errors
        if api_response.get("errors_list"):
            errors_list.extend(api_response["errors_list"])
            
        # Add highlighted words from API
        if api_response.get("highlighted_words"):
            highlighted_words.extend(api_response["highlighted_words"])
        
        # Add missed replacements to highlights
        if api_response.get("replacements_missed"):
            highlighted_words.extend(api_response["replacements_missed"])
        
        # Remove duplicates from highlighted words
        result["highlighted_words"] = list(set(highlighted_words))
        result["errors_list"] = errors_list
        
        # Build error message
        if errors_list:
            error_descriptions = [err.get("description", "") for err in errors_list if err.get("description")]
            if error_descriptions:
                result["error"] = " ".join(error_descriptions)
        elif api_response.get("error"):
            result["error"] = api_response["error"]
        
        # If no errors, mark as valid
        if not errors and not errors_list:
            result["error"] = "Excellent rewrite! You used stronger abstract nouns perfectly! 🌟"
            result["valid"] = True
        
        # Add additional fields for second attempt
        if attempt_number >= 2:
            if api_response.get("suggested_answer"):
                result["suggested_answer"] = api_response["suggested_answer"]
            if api_response.get("encouragement"):
                result["encouragement"] = api_response["encouragement"]
        
        return result