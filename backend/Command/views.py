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
import re # <-- NECESSARY IMPORT ADDED

# Set up logging
logger = logging.getLogger(__name__)

load_dotenv()

class ValidateCommandView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        self.request = request
        user_answer = request.data.get("user_answer", "").strip()
        image_context = request.data.get("imageContext", "").strip()
        attempt_number = request.data.get("attempt_number", 1)
        accepted_commands = request.data.get("acceptedCommands", [])

        # 1. Check for empty input
        if not user_answer:
            return Response({
                "isValid": False,
                "valid": False,
                "attempt_number": attempt_number,
                "error": "❌ Please write a sentence first.",
                "misspelled_words": [],
                "word_highlights": []
            }, status=status.HTTP_200_OK)

        # Get API key
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            return Response({
                "isValid": False,
                "valid": False,
                "attempt_number": attempt_number,
                "error": "❌ API configuration error.",
                "misspelled_words": [],
                "word_highlights": []
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

        
        # --- STEP 1: Strict Format Check (Python/Regex) ---
        
        initial_issues = []
        feedback_messages = []
        is_format_correct = True

        # Check: Must start with a capital letter
        if not re.match(r'^[A-Z]', user_answer):
            is_format_correct = False
            initial_issues.append("capitalization")
            feedback_messages.append("start your command with a capital letter")

        # Check: Must end with a period or exclamation mark
        if not re.search(r'[.!?]$', user_answer):
            is_format_correct = False
            initial_issues.append("punctuation")
            feedback_messages.append("end your command with a full stop (.) or exclamation mark (!)")


        # --- STEP 2: Call AI for Linguistic Check (Excluding Format) ---
        
        # Call AI with a modified prompt to ignore the rules we just checked.
        # This will return linguistic errors, even if format errors exist.
        ai_response = self._call_ai_validation(
            user_answer, image_context, accepted_commands, api_key, attempt_number
        )

        
        # --- STEP 3: Combine All Validation Results ---

        # 3a. Determine if the final answer is valid (must pass BOTH format and AI check)
        final_is_valid = is_format_correct and ai_response.get("valid", False)

        # 3b. Build the final feedback message
        final_feedback_parts = []
        
        # Add a common intro if there are errors
        if not final_is_valid:
            final_feedback_parts.append("Great effort! However, there are a few mistakes:")
        
        # Add format errors if any were found
        if feedback_messages:
            final_feedback_parts.append("You need to " + " and ".join(feedback_messages) + ".")
        
        # Add AI linguistic errors if any were found (AI's valid=False)
        if not ai_response.get("valid", False):
            # The AI feedback is specific to spelling, grammar, etc.
            ai_text = ai_response.get("feedback", "Please check your spelling and grammar.")
            
            # Remove any initial greeting/intro from AI to avoid duplication
            if not final_is_valid:
                # If we already added an intro, we try to clean the AI's feedback
                ai_text = re.sub(r'^(Great effort|Nice try|Try again|You\'re close|Remember|Check this):?\s*', '', ai_text, flags=re.IGNORECASE).strip()
                if ai_text:
                     final_feedback_parts.append(ai_text)
            else:
                 final_feedback_parts.append(ai_text)


        # 3c. Set the final error message
        if final_is_valid:
            final_error = "✅ Correct!"
        elif final_feedback_parts:
            final_error = " ".join(final_feedback_parts)
            if not final_error.endswith('.'):
                final_error += " Keep practicing, you're doing well!"
        else:
            final_error = "There was an unknown error during validation. Please try again."

        # 3d. Merge issues and highlights
        final_issues = initial_issues + ai_response.get("issues", [])
        final_misspelled_words = ai_response.get("misspelled_words", [])
        final_word_highlights = ai_response.get("word_highlights", [])
        
        # --- STEP 4: Return Final Response ---
        
        result = {
            "isValid": final_is_valid,
            "valid": final_is_valid,
            "attempt_number": attempt_number,
            "error": final_error,
            "misspelled_words": final_misspelled_words,
            "word_highlights": final_word_highlights,
            "issues": final_issues
        }

        return Response(result, status=status.HTTP_200_OK)

    def _call_ai_validation(self, user_answer, image_context, accepted_commands, api_key, attempt_number):
        """Call OpenRouter AI to validate the command comprehensively, skipping first-letter capitalization and end punctuation checks."""
        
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
            "X-Title": "CommandsApp"
        }

        commands_str = ", ".join([f'"{cmd}"' for cmd in accepted_commands])

        # --- MODIFIED SYSTEM PROMPT (EXCLUDES FORMAT CHECKS) ---
        system_prompt = f"""You are an expert English teacher validating imperative commands written by young learners.

SCENARIO: {image_context}
STUDENT'S COMMAND: "{user_answer}"
ACCEPTED CORRECT COMMANDS: {commands_str}

Your task: Validate the student's command comprehensively and provide encouraging feedback.

**IMPORTANT: The first-letter capitalization and the end punctuation are being handled separately. DO NOT check for or mention these in the feedback or the issues list.**

Check these remaining aspects:
1. Spelling - All words must be spelled correctly (except proper nouns). Also check for internal capitalization errors (e.g., capitalizing a word mid-sentence unnecessarily).
2. Grammar - Correct verb form, subject usage, word order, etc.
3. Vocabulary - Are the words used correct for the context? (e.g., using 'of' when 'off' is needed)
4. Scenario Match - Does the command match the given scenario?
5. Command Accuracy - Does it match or convey the same meaning as accepted commands?

Return ONLY valid JSON (no markdown, no extra text):
{{
  "valid": true/false,
  "feedback": "Encouraging, specific feedback message for the student that explains what's incorrect (spelling, grammar, word choice, or scenario). If valid=true, provide a short, positive confirmation like 'That's perfect!'",
  "misspelled_words": ["word1", "word2"],
  "word_highlights": [
    {{"start": 5, "end": 7, "word": "teh", "type": "spelling"}}
  ],
  "issues": [
    "spelling",
    "grammar",
    "vocabulary",
    "scenario",
    "command_accuracy"
  ]
}}

IMPORTANT RULES:
- misspelled_words: Include ONLY words that are misspelled (wrong letters/spelling). **DO NOT include words that are used incorrectly but are correctly spelled (like 'of' instead of 'off').** Exclude proper nouns.
- word_highlights: Provide exact start/end character positions for misspelled words in the student's answer: "{user_answer}"
- feedback: Write as if you're a friendly teacher talking directly to the student. Be encouraging but honest. Point out the specific error(s) found in the remaining checks.
- valid: true ONLY if spelling, grammar, vocabulary, and command accuracy are ALL correct.
- issues: List only the actual issues found (empty array if valid=true).
"""

        user_prompt = f'Validate this command (Attempt {attempt_number}): "{user_answer}"'

        for model in models_to_try:
            try:
                payload = {
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.1,
                    "max_tokens": 1000,
                    "response_format": {"type": "json_object"}
                }

                response = requests.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=15
                )

                if response.status_code == 200:
                    return self._process_ai_response(response)
                elif response.status_code in [404, 429]:
                    logger.warning(f"Model {model} rate limited or not found, trying next...")
                    continue
                else:
                    logger.warning(f"Model {model} returned {response.status_code}")
                    continue

            except Exception as e:
                logger.warning(f"Request failed for model {model}: {str(e)}")
                continue

        logger.warning("All models failed, using fallback")
        return {
            "valid": False,
            "feedback": "Unable to validate right now. Please try again.",
            "misspelled_words": [],
            "word_highlights": [],
            "issues": ["system_error"]
        }

    def _process_ai_response(self, response):
        """Process and validate AI response"""
        try:
            data = response.json()
            content = data["choices"][0]["message"]["content"].strip()
            
            # Clean JSON if wrapped in markdown
            if content.startswith("```json"):
                content = content[7:-3].strip()
            elif content.startswith("```"):
                content = content[3:-3].strip()
            
            ai_data = json.loads(content)
            
            # Ensure required fields exist
            if "misspelled_words" not in ai_data:
                ai_data["misspelled_words"] = []
            if "word_highlights" not in ai_data:
                ai_data["word_highlights"] = []
            if "feedback" not in ai_data:
                ai_data["feedback"] = "Please try again."
            if "issues" not in ai_data:
                ai_data["issues"] = []
            
            logger.info(f"AI Response: {ai_data}")
            return ai_data
            
        except Exception as e:
            logger.error(f"Error processing AI response: {str(e)}")
            return {
                "valid": False,
                "feedback": "Unable to process validation. Please try again.",
                "misspelled_words": [],
                "word_highlights": [],
                "issues": ["system_error"]
            }

    # NOTE: _build_result is no longer necessary as the logic is now within post() for consolidation.
    # It is kept here for completeness but is not used by the post() method above.
    def _build_result(self, ai_response, user_answer, attempt_number):
        """Build the final response to send to frontend"""
        
        result = {
            "isValid": ai_response.get("valid", False),
            "valid": ai_response.get("valid", False),
            "attempt_number": attempt_number,
            "error": ai_response.get("feedback", "Please try again."),
            "misspelled_words": ai_response.get("misspelled_words", []),
            "word_highlights": ai_response.get("word_highlights", []),
            "issues": ai_response.get("issues", [])
        }

        return result