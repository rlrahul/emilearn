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

class CommandsL4_1(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        self.request = request  # Store request for use in other methods
        user_commands = request.data.get("user_commands", [])  # List of commands
        scenario = request.data.get("scenario", "").strip()
        language_variant = request.data.get("language_variant", "british").lower()
        attempt_number = request.data.get("attempt_number", 1)
        command_index = request.data.get("command_index", None)  # For single command validation
        validation_type = request.data.get("validation_type", "individual")  # 'individual', 'final'
        
        # Handle individual command validation (for tick button)
        if validation_type == "individual" and command_index is not None and len(user_commands) == 1:
            return self._validate_individual_command(
                user_commands[0], scenario, language_variant, attempt_number, command_index
            )
        
        # Handle final validation (all commands together)
        if validation_type == "final":
            return self._validate_final_commands(
                user_commands, scenario, language_variant, attempt_number
            )
        
        # Fallback to single command validation for backward compatibility
        if command_index is not None and len(user_commands) == 1:
            return self._validate_individual_command(
                user_commands[0], scenario, language_variant, attempt_number, command_index
            )
        
        # Handle full validation (original approach)
        return self._validate_final_commands(
            user_commands, scenario, language_variant, attempt_number
        )

    def _validate_individual_command(self, command, scenario, language_variant, attempt_number, command_index):
        """Validate a single command for individual tick button validation"""
        
        # Basic validation for single command
        basic_check = self._basic_validation_single(command, command_index + 1)
        
        # API call for context and grammar checking
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            return Response({
                "valid": False,
                "error": "API configuration error.",
                "attempt_number": attempt_number,
                "highlighted_words": []
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        # Call the grammar and context API for single command
        api_response = self._call_grammar_api_individual(
            command, scenario, api_key, language_variant, attempt_number, command_index + 1
        )
        
        # Merge results for single command
        merged_result = self._merge_results_individual(basic_check, api_response, attempt_number, command_index + 1)
        
        return Response(merged_result, status=status.HTTP_200_OK)

    def _validate_final_commands(self, user_commands, scenario, language_variant, attempt_number):
        """Validate all commands together for final check"""
        
        # Basic validation
        basic_check = self._basic_validation(user_commands)
        
        # API call for context and grammar checking
        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            return Response({
                "valid": False,
                "error": "API configuration error.",
                "attempt_number": attempt_number
            }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        # Call the grammar and context API
        api_response = self._call_grammar_api_final(
            user_commands, scenario, api_key, language_variant, attempt_number
        )
        
        # Merge results
        merged_result = self._merge_results_final(basic_check, api_response, attempt_number)
        
        return Response(merged_result, status=status.HTTP_200_OK)

    def _basic_validation_single(self, command, command_number):
        """Perform basic validation checks on a single command"""
        result = {
            "valid": True,
            "errors": [],
            "highlighted_words": [],
            "command_number": command_number
        }
        
        if not command or not command.strip():
            result["valid"] = False
            result["errors"].append(f"Command {command_number} is empty. Please write a command.")
            return result
        
        command = command.strip()
        words = command.split()
        
        # 1. Check if it starts with a capital letter
        if not command[0].isupper():
            result["errors"].append("Start with a capital letter.")
            result["highlighted_words"].append(words[0] if words else "")
            result["valid"] = False
        
        # 2. Check punctuation - must end with full stop or exclamation mark
        if not re.search(r'[.!]$', command):
            result["errors"].append("End with a full stop or exclamation mark.")
            if words:
                result["highlighted_words"].append(words[-1])
            result["valid"] = False
        
        # 3. Check if it starts with a bossy verb (imperative)
        first_word = words[0] if words else ""
        
        # Common non-verb words that shouldn't start a command
        non_verbs = [
            'the', 'a', 'an', 'my', 'your', 'his', 'her', 'their', 'this', 'that', 
            'these', 'those', 'some', 'any', 'all', 'every', 'each', 'many', 'few',
            'several', 'both', 'either', 'neither', 'much', 'little', 'more', 'most',
            'less', 'least', 'enough', 'such', 'what', 'which', 'whose', 'whom'
        ]
        
        # Common question words that shouldn't start commands
        question_words = ['who', 'what', 'when', 'where', 'why', 'how']
        
        # Common conjunctions and prepositions
        conjunctions_prepositions = [
            'and', 'but', 'or', 'so', 'yet', 'for', 'nor', 'because', 'since', 'although',
            'while', 'if', 'unless', 'until', 'before', 'after', 'when', 'where', 'as',
            'in', 'on', 'at', 'by', 'with', 'without', 'through', 'over', 'under',
            'above', 'below', 'between', 'among', 'during', 'before', 'after'
        ]
        
        all_non_verbs = non_verbs + question_words + conjunctions_prepositions
        
        if first_word.lower() in all_non_verbs:
            result["errors"].append("Start with a bossy verb (e.g., Turn, Put, Get, Wash, Mix, Add, Remove).")
            result["highlighted_words"].append(first_word)
            result["valid"] = False
        
        # 4. Additional capitalization checks for proper nouns and honorifics
        self._check_capitalization(command, result)
        
        return result

    def _check_capitalization(self, command, result):
        """Check for proper capitalization of proper nouns and honorifics"""
        words = command.split()
        
        # Common proper nouns that should be capitalized
        proper_nouns = [
            # Days of the week
            'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
            # Months
            'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
            'september', 'october', 'november', 'december',
            # Common brand names and places (basic list)
            'google', 'facebook', 'apple', 'microsoft', 'amazon', 'netflix',
            'london', 'paris', 'new york', 'tokyo', 'sydney', 'berlin',
            # Languages and nationalities
            'english', 'spanish', 'french', 'german', 'chinese', 'japanese',
            'american', 'british', 'canadian', 'australian', 'european'
        ]
        
        # Honorifics and titles
        honorifics = ['mr', 'mrs', 'ms', 'miss', 'dr', 'prof', 'sir', 'madam']
        
        for i, word in enumerate(words):
            word_lower = word.lower().rstrip('.,!?;:')
            
            # Skip the first word as it should already be checked for sentence capitalization
            if i == 0:
                continue
                
            # Check proper nouns
            if word_lower in proper_nouns and not word[0].isupper():
                result["errors"].append(f"Capitalize proper nouns like '{word_lower.title()}'.")
                result["highlighted_words"].append(word)
                result["valid"] = False
            
            # Check honorifics
            if word_lower in honorifics and not word[0].isupper():
                result["errors"].append(f"Capitalize titles and honorifics like '{word_lower.title()}'.")
                result["highlighted_words"].append(word)
                result["valid"] = False

    def _basic_validation(self, commands):
        """Perform basic validation checks on all commands (for final validation)"""
        result = {
            "valid": True,
            "errors": [],
            "errors_by_command": [[] for _ in range(5)]  # List of errors for each command
        }
        
        # Check if we have exactly 5 commands
        if len(commands) != 5:
            result["valid"] = False
            result["errors"].append("Please provide exactly 5 command sentences.")
            return result
        
        # Validate each command
        for i, command in enumerate(commands):
            single_result = self._basic_validation_single(command, i + 1)
            
            if not single_result["valid"]:
                result["valid"] = False
                result["errors"].extend(single_result["errors"])
                result["errors_by_command"][i] = single_result["errors"]
        
        return result

    def _call_grammar_api_individual(self, command, scenario, api_key, language_variant, attempt_number, command_number):
        """Call grammar API for individual command validation with highlighting"""
        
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
            "X-Title": "CommandsL4_1"
        }

        system_prompt = f"""You are a friendly grammar checker for children learning {language_variant.capitalize()} English.

        The child is writing step-by-step instructions for: "{scenario}"
        This is command {command_number} of 5 total commands.
        
        The command they wrote is: "{command}"
        
        Check this command for:
        1. Starts with a bossy verb (imperative form)
        2. Has correct spelling and grammar
        3. Has proper capitalization (sentence start, proper nouns, honorifics)
        4. Ends with full stop or exclamation mark
        5. Is relevant to the scenario "{scenario}"
        6. Makes logical sense as step {command_number} in the process
        7. Uses appropriate vocabulary for the context
        
        IMPORTANT: For any errors found, identify the specific words that have issues and include them in "highlighted_words".
        
        Return ONLY a JSON response:
        {{
          "valid": true/false,
          "error": "Brief, encouraging feedback for this specific command",
          "highlighted_words": ["list of specific words that have errors - these will be highlighted in yellow"],
          "command_analysis": {{
            "command_number": {command_number},
            "valid": true/false,
            "errors": ["list of specific errors for this command"],
            "suggestions": "Specific suggestion for improvement if needed",
            "spelling_errors": ["words with spelling issues"],
            "grammar_issues": ["specific grammar problems"],
            "capitalization_issues": ["words that need capitalization"],
            "punctuation_issues": ["punctuation problems"],
            "verb_issues": ["if doesn't start with bossy verb"]
          }},
          "context_appropriate": true/false,
          "context_feedback": "Feedback about whether this command fits the scenario and step number",
          "order_appropriate": true/false,
          "order_feedback": "Feedback about whether this makes sense as step {command_number}"
        }}"""

        user_prompt = f'Check this command for step {command_number} of "{scenario}": "{command}"'

        for model in models_to_try:
            try:
                payload = {
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.3,
                    "max_tokens": 800,
                    "response_format": {"type": "json_object"}
                }

                response = requests.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=15
                )

                if response.status_code == 200:
                    return self._process_api_response_individual(response, command_number)
                elif response.status_code in [404, 429]:
                    continue
                else:
                    logger.warning(f"Model {model} returned {response.status_code}")
                    continue

            except Exception as e:
                logger.warning(f"Request failed for model {model}: {str(e)}")
                continue

        # Fallback response for individual command
        return {
            "valid": True,
            "error": "Good try! Keep going.",
            "highlighted_words": [],
            "command_analysis": {
                "command_number": command_number,
                "valid": True,
                "errors": [],
                "highlighted_words": []
            }
        }

    def _call_grammar_api_final(self, user_commands, scenario, api_key, language_variant, attempt_number):
        """Call grammar API for final validation of all commands"""
        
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
            "X-Title": "CommandsL4_1"
        }

        commands_text = "\n".join([f"{i+1}. {cmd}" for i, cmd in enumerate(user_commands)])

        system_prompt = f"""You are a friendly grammar checker for children learning {language_variant.capitalize()} English.

        The child has written a complete set of 5 step-by-step instructions for: "{scenario}"
        
        Their commands are:
        {commands_text}
        
        Check ALL commands for:
        1. Each starts with a bossy verb (imperative form)
        2. Correct spelling and grammar
        3. Proper capitalization (sentence start, proper nouns, honorifics)
        4. End with full stop or exclamation mark
        5. Are relevant to the scenario "{scenario}"
        6. Are in logical order for the process
        7. Use appropriate vocabulary for the context
        8. Work together as a complete set of instructions
        
        Return ONLY a JSON response:
        {{
          "valid": true/false,
          "error": "Overall feedback about all commands",
          "commands_feedback": [
            {{
              "command_number": 1,
              "valid": true/false,
              "errors": ["list of errors for command 1"],
              "highlighted_words": ["words to highlight in command 1"]
            }},
            {{
              "command_number": 2,
              "valid": true/false,
              "errors": ["list of errors for command 2"],
              "highlighted_words": ["words to highlight in command 2"]
            }},
            // ... for all 5 commands
          ],
          "overall_feedback": "Feedback about the complete set of instructions",
          "order_issues": ["any issues with the logical order"],
          "context_issues": ["any issues with relevance to scenario"],
          "encouragement": "Encouraging message for the child"
        }}"""

        user_prompt = f'Check these 5 commands for "{scenario}":\n{commands_text}'

        for model in models_to_try:
            try:
                payload = {
                    "model": model,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt}
                    ],
                    "temperature": 0.3,
                    "max_tokens": 1200,
                    "response_format": {"type": "json_object"}
                }

                response = requests.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=20
                )

                if response.status_code == 200:
                    return self._process_api_response_final(response)
                elif response.status_code in [404, 429]:
                    continue
                else:
                    logger.warning(f"Model {model} returned {response.status_code}")
                    continue

            except Exception as e:
                logger.warning(f"Request failed for model {model}: {str(e)}")
                continue

        # Fallback response for final validation
        return {
            "valid": True,
            "error": "Great job completing all commands!",
            "commands_feedback": [
                {
                    "command_number": i + 1,
                    "valid": True,
                    "errors": [],
                    "highlighted_words": []
                } for i in range(5)
            ]
        }

    def _process_api_response_individual(self, response, command_number):
        """Process API response for individual command"""
        try:
            data = response.json()
            content = data["choices"][0]["message"]["content"].strip()
            
            # Clean JSON
            if content.startswith("```json"):
                content = content[7:-3].strip()
            elif content.startswith("```"):
                content = content[3:-3].strip()
            
            result = json.loads(content)
            
            # Ensure highlighted_words is present
            if "highlighted_words" not in result:
                result["highlighted_words"] = []
            
            return result
            
        except Exception as e:
            logger.error(f"Error processing individual command response: {str(e)}")
            return {
                "valid": True,
                "error": "Good effort!",
                "highlighted_words": [],
                "command_analysis": {
                    "command_number": command_number,
                    "valid": True,
                    "errors": [],
                    "highlighted_words": []
                }
            }

    def _process_api_response_final(self, response):
        """Process API response for final validation"""
        try:
            data = response.json()
            content = data["choices"][0]["message"]["content"].strip()
            
            # Clean JSON
            if content.startswith("```json"):
                content = content[7:-3].strip()
            elif content.startswith("```"):
                content = content[3:-3].strip()
            
            result = json.loads(content)
            
            # Ensure commands_feedback has highlighted_words for each command
            if "commands_feedback" in result:
                for cmd_feedback in result["commands_feedback"]:
                    if "highlighted_words" not in cmd_feedback:
                        cmd_feedback["highlighted_words"] = []
            
            return result
            
        except Exception as e:
            logger.error(f"Error processing final response: {str(e)}")
            return {
                "valid": True,
                "error": "Great job!",
                "commands_feedback": [
                    {
                        "command_number": i + 1,
                        "valid": True,
                        "errors": [],
                        "highlighted_words": []
                    } for i in range(5)
                ]
            }

    def _merge_results_individual(self, basic_check, api_response, attempt_number, command_number):
        """Merge basic validation and API results for individual command"""
        
        result = {
            "valid": basic_check["valid"] and api_response.get("valid", True),
            "attempt_number": attempt_number,
            "command_number": command_number,
            "error": "",
            "highlighted_words": [],
            "errors_list": [],
            "commands_feedback": []
        }
        
        # Combine highlighted words from basic check and API
        highlighted_words = list(set(basic_check.get("highlighted_words", []) + api_response.get("highlighted_words", [])))
        result["highlighted_words"] = highlighted_words
        
        # Process command feedback
        command_feedback = {
            "command_number": command_number,
            "errors": basic_check.get("errors", []),
            "highlighted_words": highlighted_words
        }
        
        # Add API errors for this command
        api_command = api_response.get("command_analysis", {})
        if api_command:
            command_feedback["errors"].extend(api_command.get("errors", []))
            
            # Add specific error types
            if api_command.get("spelling_errors"):
                command_feedback["spelling_errors"] = api_command["spelling_errors"]
            if api_command.get("grammar_issues"):
                command_feedback["grammar_issues"] = api_command["grammar_issues"]
            if api_command.get("capitalization_issues"):
                command_feedback["capitalization_issues"] = api_command["capitalization_issues"]
        
        result["commands_feedback"].append(command_feedback)
        
        # Build error message
        if not result["valid"]:
            if basic_check.get("errors"):
                result["error"] = " ".join(basic_check["errors"])
            elif api_response.get("error"):
                result["error"] = api_response["error"]
            else:
                result["error"] = f"Please check command {command_number}."
        else:
            result["error"] = api_response.get("error", f"Great! Command {command_number} looks good!")
        
        # Add context and order feedback if available
        if not api_response.get("context_appropriate", True):
            result["valid"] = False
            context_feedback = api_response.get("context_feedback", "This command doesn't fit the scenario.")
            result["error"] = context_feedback
            result["errors_list"].append(context_feedback)
        
        if not api_response.get("order_appropriate", True):
            result["valid"] = False
            order_feedback = api_response.get("order_feedback", "This command is not in the right order.")
            result["error"] = order_feedback
            result["errors_list"].append(order_feedback)
        
        return result

    def _merge_results_final(self, basic_check, api_response, attempt_number):
        """Merge basic validation and API results for final validation"""
        
        result = {
            "valid": basic_check["valid"] and api_response.get("valid", True),
            "attempt_number": attempt_number,
            "error": "",
            "errors_list": [],
            "commands_feedback": []
        }
        
        # Process commands feedback from API
        api_commands_feedback = api_response.get("commands_feedback", [])
        
        # Merge with basic validation results
        for i in range(5):
            command_feedback = {
                "command_number": i + 1,
                "errors": basic_check.get("errors_by_command", [[] for _ in range(5)])[i],
                "highlighted_words": []
            }
            
            # Find corresponding API feedback
            api_cmd_feedback = None
            for api_cmd in api_commands_feedback:
                if api_cmd.get("command_number") == i + 1:
                    api_cmd_feedback = api_cmd
                    break
            
            if api_cmd_feedback:
                command_feedback["errors"].extend(api_cmd_feedback.get("errors", []))
                command_feedback["highlighted_words"] = api_cmd_feedback.get("highlighted_words", [])
                command_feedback["valid"] = api_cmd_feedback.get("valid", True)
            else:
                command_feedback["valid"] = len(command_feedback["errors"]) == 0
            
            result["commands_feedback"].append(command_feedback)
        
        # Build overall error message
        if not result["valid"]:
            if api_response.get("error"):
                result["error"] = api_response["error"]
            elif basic_check.get("errors"):
                result["error"] = "Some commands need improvement: " + "; ".join(basic_check["errors"])
            else:
                result["error"] = "Please review and improve your commands."
        else:
            result["error"] = api_response.get("error", "Excellent! All your commands are perfect!")
        
        # Add overall feedback
        if api_response.get("overall_feedback"):
            result["overall_feedback"] = api_response["overall_feedback"]
        
        if api_response.get("order_issues"):
            result["errors_list"].extend(api_response["order_issues"])
        
        if api_response.get("context_issues"):
            result["errors_list"].extend(api_response["context_issues"])
        
        if api_response.get("encouragement"):
            result["encouragement"] = api_response["encouragement"]
        
        return result

