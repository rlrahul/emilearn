import os
import json
import re
import requests
import time
import logging
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from dotenv import load_dotenv

load_dotenv()
logger = logging.getLogger(__name__)

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY")

def validate_local_rules(text):
    """Handle simple local validations like capitalization and punctuation"""
    errors = []
    
    if text and not text[0].isupper():
        errors.append("sentence_start")
    
    if text and not text.rstrip().endswith(('.', '!', '?')):
        errors.append("sentence_end")
    
    if len(text.strip()) < 5:
        errors.append("too_short")
    
    return errors

def get_question_prompt(question_id):
    strict_spell = "Flag any word that is not a standard English word as a spelling error, even if it looks similar to a correct word. Do not accept repeated letters or invented spellings."
    prompts = {
        'a': f"""You are a friendly English teacher helping a 10-year-old student write about today's weather.\n\nCheck their statement for:\n1. Spelling errors - highlight with <span class=\"spelling-error\">word</span>\n2. Grammar mistakes\n3. Whether it makes sense and is about weather\n4. Whether the words are arranged properly\n\nThe statement should be about weather (sunny, rainy, cloudy, windy, warm, cold, hot, temperature, etc.).\n\nAccept both US and UK English spellings (e.g., 'color' and 'colour', 'favorite' and 'favourite') as correct.\n{strict_spell}\n\nBe encouraging and helpful! If there are mistakes, explain them simply.\n\nFor second attempts, provide:\n- The full correct answer\n- Specific spelling corrections with explanations\n- Grammar corrections with explanations\n- Why their answer doesn't fully meet requirements\n\nRespond EXACTLY in this JSON format:\n{{\n  \"is_valid\": boolean,\n  \"error\": \"spelling|grammar|relevance|structure\"|null,\n  \"message\": string (friendly message for a 10-year-old),\n  \"suggestion\": string|null,\n  \"highlighted_html\": string (original text with HTML markup for errors),\n  \"corrected_answer\": string|null (full correct answer for second attempts)\n}}""",
        'b': f"""You are a friendly English teacher helping a 10-year-old student write about their favorite animal.\n\nCheck their statement for:\n1. Spelling errors - highlight with <span class=\"spelling-error\">word</span>\n2. Grammar mistakes\n3. Whether it makes sense and is about their favorite animal\n4. Whether the words are arranged properly\n\nThe statement should mention an animal (dog, cat, lion, elephant, bird, fish, etc.) and use words like \"favorite\" or \"favourite\".\n{strict_spell}\n\nFor second attempts, provide:\n- The full correct answer\n- Specific spelling corrections with explanations\n- Grammar corrections with explanations\n- Why their answer doesn't fully meet requirements\n\nRespond EXACTLY in this JSON format:\n{{\n  \"is_valid\": boolean,\n  \"error\": \"spelling|grammar|relevance|structure\"|null,\n  \"message\": string (friendly message for a 10-year-old),\n  \"suggestion\": string|null,\n  \"highlighted_html\": string (original text with HTML markup for errors),\n  \"corrected_answer\": string|null (full correct answer for second attempts)\n}}""",
        'c': f"""You are a friendly English teacher helping a 10-year-old student write about something they enjoy doing and when they do it.\n\nCheck their statement for:\n1. Spelling errors - highlight with <span class=\"spelling-error\">word</span>\n2. Grammar mistakes\n3. Whether it makes sense and mentions both an activity AND when they do it\n4. Whether the words are arranged properly\n5. Whether the statement is related to the question given\n{strict_spell}\n\nFor second attempts, provide:\n- The full correct answer\n- Specific spelling corrections with explanations\n- Grammar corrections with explanations\n- Why their answer doesn't fully meet requirements\n\nRespond EXACTLY in this JSON format:\n{{\n  \"is_valid\": boolean,\n  \"error\": \"spelling|grammar|relevance|structure\"|null,\n  \"message\": string (friendly message for a 10-year-old),\n  \"suggestion\": string|null,\n  \"highlighted_html\": string (original text with HTML markup for errors),\n  \"corrected_answer\": string|null (full correct answer for second attempts)\n}}"""
    }
    return prompts.get(question_id, prompts['a'])

@csrf_exempt
def validate_statement(request):
    if request.method != 'POST':
        return JsonResponse({
            'is_valid': False,
            'error': 'invalid_method',
            'message': 'Only POST requests are allowed'
        }, status=405)

    try:
        data = json.loads(request.body)
        text = data.get('answer', '').strip()
        question_id = data.get('question_id', 'a')
        attempts_left = data.get('attempts_left', 2)
    except (ValueError, TypeError, json.JSONDecodeError) as e:
        return JsonResponse({
            'is_valid': False,
            'error': 'bad_request',
            'message': 'Invalid request data',
            'suggestion': 'Please check your input and try again'
        }, status=400)

    if not text:
        return JsonResponse({
            'is_valid': False,
            'error': 'empty',
            'message': "Please write something! Your answer is empty.",
            'suggestion': get_example_suggestion(question_id),
            'highlighted_html': text,
            'corrected_answer': None
        })

    local_errors = validate_local_rules(text)
    if local_errors:
        error_messages = {
            'sentence_start': "Remember to start your sentence with a capital letter!",
            'sentence_end': "Don't forget to end your sentence with proper punctuation (.!?).",
            'too_short': "Your answer is too short. Try writing a complete sentence!"
        }
        message = " ".join([error_messages.get(error, "") for error in local_errors])
        return JsonResponse({
            'is_valid': False,
            'error': 'local_rules',
            'message': message,
            'suggestion': get_example_suggestion(question_id),
            'highlighted_html': text,
            'corrected_answer': None
        })

    try:
        if not OPENROUTER_API_KEY:
            raise ValueError("OpenRouter API key not configured")

        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": request.build_absolute_uri('/'),
            "X-Title": "English Learning App"
        }

        # Only reveal the answer and spelling corrections if this is the second consecutive incorrect attempt
        reveal_answer = (attempts_left == 0)
        prompt = get_question_prompt(question_id)
        if reveal_answer:
            prompt += "\n\nThe student has tried this question twice and needs more detailed help. Please provide the full correct answer in 'corrected_answer' field, specific spelling corrections with explanations, grammar corrections with explanations, and why their answer doesn't fully meet requirements."
        else:
            prompt += "\n\nIf the student's answer is incorrect, DO NOT mention or reveal the correct spelling or answer. Only highlight the misspelled word(s) in yellow and give a friendly, encouraging message."

        payload = {
            "model": "anthropic/claude-3-sonnet",
            "messages": [
                {"role": "system", "content": prompt},
                {"role": "user", "content": f"Student's statement: {text}"}
            ],
            "max_tokens": 1000,
            "temperature": 0.2,
            "response_format": {"type": "json_object"}
        }

        max_retries = 2
        for attempt in range(max_retries):
            try:
                response = requests.post(
                    "https://openrouter.ai/api/v1/chat/completions",
                    headers=headers,
                    json=payload,
                    timeout=(3.05, 27)
                )
                if response.status_code == 429:
                    retry_after = int(response.headers.get('Retry-After', 5))
                    time.sleep(retry_after)
                    continue
                response.raise_for_status()
                ai_response = response.json()
                content = ai_response['choices'][0]['message']['content']
                parsed = json.loads(content)
                # Always highlight spelling errors in yellow
                if parsed.get('highlighted_html'):
                    parsed['highlighted_html'] = re.sub(
                        r'<span class="spelling-error">(.*?)</span>',
                        r'<span class="spelling-error" style="background:yellow;">\1</span>',
                        parsed['highlighted_html']
                    )
                # Only reveal the answer if this is the second consecutive incorrect attempt
                if not reveal_answer:
                    parsed['corrected_answer'] = None
                    # Custom feedback for spelling errors (first attempt only)
                    misspelled = re.findall(r'<span class="spelling-error" style="background:yellow;">(.*?)</span>', parsed['highlighted_html'])
                    if misspelled:
                        parsed['message'] = f"There is a spelling mistake in the word: {', '.join(misspelled)}. Please check the spelling."
                else:
                    # On second failed attempt, reveal the sample answer from OpenRouter API
                    if parsed.get('corrected_answer'):
                        parsed['message'] = f"Here is a sample answer: {parsed['corrected_answer']}"
                parsed.setdefault('suggestion', get_example_suggestion(question_id))
                return JsonResponse(parsed)
            except requests.exceptions.Timeout:
                if attempt == max_retries - 1:
                    raise
                time.sleep(1)
                continue
    except requests.exceptions.RequestException as e:
        logger.error(f"OpenRouter API error: {str(e)}")
        return JsonResponse({
            'is_valid': False,
            'error': 'api_error',
            'message': "Our grammar checker is temporarily unavailable.",
            'suggestion': "Please try again in a few minutes.",
            'highlighted_html': text,
            'corrected_answer': None
        }, status=503)
    except Exception as e:
        logger.error(f"Unexpected error: {str(e)}")
        return JsonResponse({
            'is_valid': False,
            'error': 'server_error',
            'message': "We're experiencing technical difficulties.",
            'suggestion': "Your progress won't be lost. Please try again later.",
            'highlighted_html': text,
            'corrected_answer': None
        }, status=500)

def get_example_suggestion(question_id):
    examples = {
        'a': "Example: 'Today is sunny and warm.'",
        'b': "Example: 'My favorite animal is the lion because it's strong.'",
        'c': "Example: 'I enjoy reading books before bedtime.'"
    }
    return examples.get(question_id, "Try writing a complete sentence.")