from django.shortcuts import render
import os
import requests
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from dotenv import load_dotenv
import re

load_dotenv()

@csrf_exempt
def check(request):
    if request.method == 'POST':
        import json
        data = json.loads(request.body)
        word = data.get('word')
        sentence = data.get('sentence')
        attempt_count = data.get('attempt_count', 1)

        if not word or not sentence:
            return JsonResponse({'error': 'Word and sentence are required.'}, status=400)

        # Local rule checks
        if word.lower() not in sentence.lower():
            return JsonResponse({
                'result': f'The compound word "{word}" is missing.',
                'highlight_words': [word],
                'error_type': 'missing_word'
            })

        if not sentence[0].isupper():
            first_word = sentence.split()[0] if sentence.split() else sentence
            return JsonResponse({
                'result': 'The sentence must start with a capital letter.',
                'highlight_words': [first_word],
                'error_type': 'capitalization'
            })

        if not sentence.strip().endswith('.'):
            words_in_sentence = sentence.strip().split()
            last_word = words_in_sentence[-1] if words_in_sentence else sentence.strip()
            return JsonResponse({
                'result': 'The sentence must end with a full stop.',
                'highlight_words': [last_word],
                'error_type': 'punctuation'
            })

        # AI-based grammar/meaning check
        api_key = os.getenv('OPENROUTER_API_KEY')
        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://your-app-domain.com",
            "X-Title": "Check Validator"
        }

        prompt = (
            "You are an English teacher. Your job is to evaluate the student's sentence.\n\n"
            "Instructions:\n"
            "1. If the sentence is grammatically correct, uses the given compound word properly, and makes complete sense, reply with exactly:\n"
            "VALID\n\n"
            "2. If the sentence has ANY issue (grammar, spelling, unclear meaning), respond with a JSON object containing:\n"
            "- 'result': A clear, specific explanation of what's wrong\n"
            "- 'errors': An array of the EXACT misspelled or problematic words from the sentence\n"
            "- 'error_type': Either 'spelling' for spelling mistakes or 'grammar' for other issues\n\n"
            "Example responses:\n"
            '{"result": "The word \\"brudh\\" should be \\"brush\\".", "errors": ["brudh"], "error_type": "spelling"}\n'
            '{"result": "The sentence is unclear and doesn\'t make sense.", "errors": [], "error_type": "grammar"}\n'
            '{"result": "Multiple spelling errors found.", "errors": ["wrng", "speling"], "error_type": "spelling"}\n\n'
            "IMPORTANT:\n"
            "- Only include the ACTUAL misspelled words in the 'errors' array\n"
            "- Don't include correctly spelled words in 'errors'\n"
            "- If there are no spelling errors but other issues, use 'error_type': 'grammar' and empty 'errors' array\n"
            "- If there are spelling errors, use 'error_type': 'spelling'\n"
            "- Be specific about what's wrong in the 'result' field"
        )
  
        payload = {
            "model": "openai/gpt-4o-mini",
            "messages": [
                {"role": "system", "content": prompt},
                {"role": "user", "content": f'Compound word to use: {word}\nStudent sentence: {sentence}'}
            ]
        }

        try:
            response = requests.post(url, headers=headers, json=payload, timeout=10)
            if response.status_code == 200:
                result_raw = response.json()['choices'][0]['message']['content'].strip()

                if result_raw.strip().upper() == 'VALID':
                    return JsonResponse({
                        'result': 'Valid',
                        'highlight_words': [],
                        'error_type': 'none'
                    })

                try:
                    parsed = json.loads(result_raw)
                    error_type = parsed.get('error_type', 'grammar')
                    spelling_errors = parsed.get('errors', [])
                    # Handle spelling mistakes based on attempt count
                    if error_type == 'spelling':
                        if attempt_count == 1:
                            # First attempt: highlight only the misspelled word(s), no answer
                            return JsonResponse({
                                'result': 'You have a spelling mistake.',
                                'highlight_words': spelling_errors,
                                'error_type': 'spelling'
                            })
                        else:
                            # Second attempt: highlight and reveal the correct word/answer
                            return JsonResponse({
                                'result': parsed.get('result', 'You have a spelling mistake.'),
                                'highlight_words': spelling_errors,
                                'error_type': 'spelling'
                            })
                    else:
                        # Grammar or other errors - show specific feedback
                        return JsonResponse({
                            'result': parsed.get('result', 'There are some issues in your sentence.'),
                            'highlight_words': parsed.get('errors', []),
                            'error_type': error_type
                        })
                        
                except json.JSONDecodeError as e:
                    # Fallback for invalid JSON response
                    error_words = []
                    quoted_words = re.findall(r'"([^"]*)"', result_raw)
                    if quoted_words:
                        for word_candidate in quoted_words:
                            if len(word_candidate) < 20:
                                error_words.append(word_candidate)
                    
                    if error_words and attempt_count == 1:
                        return JsonResponse({
                            'result': 'You have a spelling mistake.',
                            'highlight_words': [],
                            'error_type': 'spelling'
                        })
                    elif error_words:
                        return JsonResponse({
                            'result': 'You have a spelling mistake.',
                            'highlight_words': error_words[:3],
                            'error_type': 'spelling'
                        })
                    else:
                        return JsonResponse({
                            'result': 'There are some issues in your sentence. Please check your spelling and grammar.',
                            'highlight_words': error_words[:3] if attempt_count > 1 else [],
                            'error_type': 'spelling' if error_words else 'grammar'
                        })

            return JsonResponse({'error': f'API request failed: {response.text}'}, status=500)

        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

    return JsonResponse({'error': 'Invalid request'}, status=400)