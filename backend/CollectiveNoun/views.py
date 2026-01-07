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

class CollectiveNounCheckView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        text = request.data.get("text", "").strip()
        collective_noun = request.data.get("collective_noun", "").strip().lower()
        language_variant = request.data.get("language_variant", "british").lower()
        attempt_number = request.data.get("attempt_number", 1)

        # First perform basic validation
        basic_check = self._basic_validation(text, collective_noun)

        # Only proceed to API check if basic validation passes
        if not basic_check.get("valid", False):
            basic_check["attempt_number"] = attempt_number
            return Response(basic_check, status=status.HTTP_200_OK)

        # If basic validation passes, call grammar API
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            return Response({
                "valid": False,
                "error": "API configuration error.",
                "grammarErrors": ["API key not configured"],
                "highlighted_words": [],
                "attempt_number": attempt_number
            }, status=status.HTTP_200_OK)

        api_response = self._call_collective_noun_api(
            text, 
            collective_noun, 
            api_key, 
            language_variant, 
            attempt_number
        )

        return api_response

    def _basic_validation(self, text, collective_noun):
        """Perform basic validation checks specific to collective nouns"""
        result = {
            "valid": True,
            "error": "",
            "grammarErrors": [],
            "highlighted_words": []
        }

        errors = []

        # Check minimum word count
        words = text.split()
        if len(words) < 5:  # Collective noun sentences tend to be longer
            result["valid"] = False
            errors.append("Sentence is too short (minimum 5 words for collective nouns).")
            result["grammarErrors"].append("Sentence length")

        # Check if collective noun is used
        if collective_noun and collective_noun.lower() not in text.lower():
            result["valid"] = False
            errors.append(f"Your sentence should use the collective noun '{collective_noun}'.")
            result["grammarErrors"].append("Collective noun missing")
            result["highlighted_words"].append(collective_noun)

        # Check if sentence starts with capital letter
        if text and not text[0].isupper():
            result["valid"] = False
            errors.append("Sentence must start with a capital letter.")
            result["grammarErrors"].append("Capitalization error")
            result["highlighted_words"].append(text[0])

        # Check sentence ends with proper punctuation
        if text and not re.search(r'[.!?]$', text):
            result["valid"] = False
            errors.append("Sentence must end with proper punctuation (.!?).")
            result["grammarErrors"].append("Punctuation error")
            result["highlighted_words"].append(text[-1])

        if errors:
            result["error"] = " ".join(errors)

        return result

    def _call_collective_noun_api(self, text, collective_noun, api_key, language_variant, attempt_number):
        """Call grammar API with specialized prompts for collective nouns"""
        models_to_try = [
            "openai/gpt-4o-mini",
            "anthropic/claude-3-haiku",
            "google/gemini-flash-1.5"
        ]

        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "CollectiveNounChecker"
        }

        if attempt_number == 1:
            system_prompt = f"""You are a grammar checker specialized in collective nouns for children learning {language_variant.capitalize()} English.
            Analyze the text and return ONLY a JSON response with this structure:
            {{
              "valid": true/false,
              "error": "General hint if invalid (e.g., 'Check your collective noun usage')",
              "grammarErrors": ["Error type like 'Collective noun' or 'Grammar'"],
              "highlighted_words": ["problematic words"],
              "language_variant": "{language_variant}",
              "child_friendly_feedback": "Encouraging feedback for correct answers or helpful hint for incorrect ones"
            }}

            VALIDATION RULES:
            1. COLLECTIVE NOUN: The sentence MUST correctly use '{collective_noun}' as a collective noun.
               - If missing: "error": "Use '{collective_noun}' as a collective noun", "grammarErrors": ["Collective noun missing"]
               - If used incorrectly (e.g., "a group of penguins" instead of "a colony of penguins"): 
                 "error": "Use the correct collective noun '{collective_noun}'", 
                 "grammarErrors": ["Incorrect collective noun"]
               - If correct: "child_friendly_feedback": "Excellent! You used '{collective_noun}' perfectly!"

            2. GRAMMAR: Check for basic grammar errors but focus on collective noun usage.

            3. MEANING: The collective noun should be used in a meaningful context.
               - "a colony of penguins stood together" = valid
               - "a colony of penguins ate my homework" = invalid (illogical)
            
            4. POSITIVE FEEDBACK: For valid sentences, provide encouraging feedback like:
               - "Fantastic work with collective nouns!"
               - "Perfect use of '{collective_noun}'!"
               - "Great job! You understand collective nouns!"
               - "Excellent sentence structure!"
            """
        else:
            system_prompt = f"""You are a grammar checker specialized in collective nouns for children. Provide detailed feedback.
            Return ONLY JSON with this structure:
            
            For CORRECT answers:
            {{
              "valid": true,
              "error": "",
              "grammarErrors": [],
              "highlighted_words": [],
              "language_variant": "{language_variant}",
              "child_friendly_feedback": "Encouraging feedback for correct answers"
            }}
            
            For INCORRECT answers:
            {{
              "valid": false,
              "error": "Specific error message",
              "grammarErrors": ["Error: description"],
              "highlighted_words": ["incorrect words"],
              "improved_version": "Corrected sentence",
              "language_variant": "{language_variant}",
              "collective_noun_feedback": "Explanation of proper collective noun usage",
              "error_details": [
                {{
                  "type": "collective_noun",
                  "description": "How the collective noun should be used",
                  "example": "Correct example sentence"
                }}
              ]
            }}

            FOCUS ON:
            1. Correct usage of '{collective_noun}' as collective noun
            2. Provide examples of proper collective noun usage
            3. Explain why the collective noun is appropriate for the context
            4. For correct answers, provide encouraging feedback like:
               - "Well done! You got it right on your second try!"
               - "Excellent improvement! Perfect use of '{collective_noun}'!"
               - "Great job correcting your sentence!"
               - "Fantastic! You understand collective nouns now!"
            """

        user_prompt = f'Analyze this collective noun sentence: "{text}"'

        for model in models_to_try:
            try:
                payload = {
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.1,
                    "max_tokens": 200 if attempt_number == 1 else 400,
                    "response_format": {"type": "json_object"}
                }

                response = requests.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=15
                )

                if response.status_code == 200:
                    return self._process_collective_noun_response(
                        response, 
                        text, 
                        collective_noun,
                        language_variant, 
                        attempt_number
                    )
                elif response.status_code in [404, 429]:
                    continue
                else:
                    logger.warning(f"Model {model} returned {response.status_code}")
                    continue

            except (requests.exceptions.Timeout, requests.exceptions.RequestException) as e:
                logger.warning(f"Request failed for model {model}: {str(e)}")
                continue

        # Fallback if all models fail
        return Response({
            "valid": True,
            "error": "Service unavailable - basic validation passed",
            "grammarErrors": [],
            "highlighted_words": [],
            "language_variant": language_variant,
            "attempt_number": attempt_number
        }, status=status.HTTP_200_OK)

    def _process_collective_noun_response(self, response, text, collective_noun, language_variant, attempt_number):
        """Process API response for collective noun validation"""
        try:
            data = response.json()
            content = data["choices"][0]["message"]["content"].strip()

            # Clean JSON content
            if content.startswith("```json"):
                content = content[7:-3].strip()
            elif content.startswith("```"):
                content = content[3:-3].strip()

            result = json.loads(content)

            response_data = {
                "valid": result.get("valid", False),
                "error": result.get("error", ""),
                "grammarErrors": result.get("grammarErrors", []),
                "highlighted_words": [word.lower() for word in result.get("highlighted_words", []) if word],
                "language_variant": language_variant,
                "attempt_number": attempt_number,
                "collective_noun": collective_noun
            }

            if attempt_number >= 2:
                response_data.update({
                    "improved_version": result.get("improved_version", ""),
                    "collective_noun_feedback": result.get("collective_noun_feedback", 
                        f"'{collective_noun}' is the correct collective noun for this context"),
                    "error_details": result.get("error_details", [{
                        "type": "collective_noun",
                        "description": f"How to properly use '{collective_noun}' as a collective noun",
                        "example": f"Example: 'A {collective_noun} of [appropriate subjects]...'"
                    }])
                })

                # Generate child-friendly feedback
                feedback = []
                if "collective noun" in " ".join(response_data["grammarErrors"]).lower():
                    feedback.append(f"Remember to use '{collective_noun}' as a collective noun!")
                if "grammar" in " ".join(response_data["grammarErrors"]).lower():
                    feedback.append("Check your grammar!")
                
                if not feedback:
                    feedback.append("Good use of collective nouns!")
                response_data["child_friendly_feedback"] = " ".join(feedback)

            return Response(response_data, status=status.HTTP_200_OK)

        except Exception as e:
            logger.error(f"Error processing response: {str(e)}")
            return Response({
                "valid": True,
                "error": "Error processing response - basic validation passed",
                "grammarErrors": [],
                "highlighted_words": [],
                "language_variant": language_variant,
                "attempt_number": attempt_number,
                "collective_noun": collective_noun
            }, status=status.HTTP_200_OK)