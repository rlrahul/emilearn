from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from django.conf import settings as django_settings
import requests
import os
import json
import re
from dotenv import load_dotenv

load_dotenv()

@csrf_exempt
def validate_noun(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Invalid request method.'}, status=400)

    try:
        data = json.loads(request.body)
        answer = data.get('answer', '').strip()
        expected_type = data.get('expected_type', '').strip().lower()
        sentence_template = data.get('sentence', '').strip()

        if not answer or not expected_type or not sentence_template:
            return JsonResponse({'error': "Fields 'answer', 'expected_type', and 'sentence' are required."}, status=400)

        # Basic word validation
        if not re.match(r'^[a-zA-Z\s]+$', answer):
            return JsonResponse({
                'valid': False, 
                'ai_reply': 'no (invalid characters)',
                'debug_info': "Answer contains invalid characters"
            })

        # Try Django settings first (where your key is), then environment variables
        api_key = getattr(django_settings, 'OPENROUTER_API_KEY', None)
        if not api_key:
            api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            # Try fallback API keys
            api_key = os.getenv("OPENROUTER_API_KEY2") or os.getenv("OPENROUTER_API_KEY4")
        
        if not api_key:
            return JsonResponse({
                'error': {
                    'message': "No API key found. Please check Django settings or environment variables.",
                    'code': 500
                }
            }, status=500)
        
        # Clean the API key
        api_key = api_key.strip()
        print(f"DEBUG: Using API key (length: {len(api_key)}, starts with: {api_key[:15]}...)")

        # Improved prompt with better instructions
        full_sentence = sentence_template.replace("___", answer)
        prompt = f'''
You are validating a student's answer for a fill-in-the-blank exercise.

SENTENCE: "{sentence_template}"
STUDENT ANSWER: "{answer}"
REQUIRED TYPE: {expected_type}

Validation rules:
1. The word must be spelled correctly
2. The word must make grammatical sense in the sentence
3. The word must be a valid {expected_type} ONLY. Do not accept animals or things if a person is required, and vice versa.
4. Accept reasonable answers even if not the most obvious choice, but only if they match the required type.

Examples of valid common nouns:
- Person: teacher, student, doctor, child, man, woman, etc.
- Place: school, park, house, store, city, beach, etc.
- Thing: book, car, food, toy, computer, etc.

IMPORTANT: Only respond with exactly "VALID" or "INVALID" - no other text.
        '''.strip()

        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://your-app-domain.com",
            "X-Title": "Noun Validator"
        }
        payload = {
            "model": "openai/gpt-4o-mini",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.1,
            "max_tokens": 10,
            "top_p": 1.0
        }

        response = requests.post(url, headers=headers, json=payload, timeout=15)
        
        if response.status_code != 200:
            print(f"OpenRouter API error - Status: {response.status_code}")
            print(f"Response content: {response.text}")
            
            # Try to parse the error response for better error messages
            error_message = "OpenRouter API request failed"
            try:
                error_data = response.json()
                if isinstance(error_data, dict):
                    if 'error' in error_data:
                        error_info = error_data['error']
                        if isinstance(error_info, dict):
                            error_message = error_info.get('message', str(error_info))
                        else:
                            error_message = str(error_info)
                    else:
                        error_message = str(error_data)
                else:
                    error_message = response.text[:500]  # Limit error message length
            except:
                error_message = response.text[:500] if response.text else "Unknown error"
            
            return JsonResponse({
                'error': {
                    'message': error_message,
                    'code': response.status_code,
                    'details': f"OpenRouter API returned status {response.status_code}"
                }
            }, status=500)

        ai_reply = response.json()['choices'][0]['message']['content'].strip()
        # More robust response parsing
        ai_reply_clean = ai_reply.strip().lower()
        if ai_reply_clean == 'valid':
            is_valid = True
        elif ai_reply_clean == 'invalid':
            is_valid = False
        else:
            # Only fallback if the AI response is empty or unclear
            print(f"Unclear AI response: {ai_reply}, treating as invalid")
            is_valid = False

        return JsonResponse({
            'valid': is_valid, 
            'ai_reply': ai_reply,
            'debug_info': f"Clean reply: {ai_reply_clean}, Full sentence: {full_sentence}"
        })

    except requests.exceptions.RequestException as e:
        print(f"Request error: {str(e)}")
        return JsonResponse({'error': f"Request failed: {str(e)}"}, status=500)
    except KeyError as e:
        print(f"API response error: {str(e)}")
        return JsonResponse({'error': "Invalid API response format"}, status=500)
    except Exception as e:
        print(f"Unexpected error: {str(e)}")
        return JsonResponse({'error': f"Unexpected error: {str(e)}"}, status=500)

@csrf_exempt
def validate_adjective(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Invalid request method.'}, status=400)

    try:
        data = json.loads(request.body)
        answer = data.get('answer', '').strip()
        sentence_template = data.get('sentence', '').strip()

        if not answer or not sentence_template:
            return JsonResponse({'error': "Fields 'answer' and 'sentence' are required."}, status=400)

        # Manual overrides for common problematic cases
        manual_overrides = {
            "The ___ cat sat on the windowsill.": {
                'allowed': ['black', 'white', 'gray', 'small', 'big', 'fluffy', 'sleepy', 'lazy']
            },
            "She wore a ___ dress to the party.": {
                'allowed': ['beautiful', 'pretty', 'long', 'short', 'blue', 'red', 'elegant', 'fancy']
            },
            "It was a ___ day at the beach.": {
                'allowed': ['sunny', 'hot', 'windy', 'perfect', 'lovely', 'warm', 'beautiful', 'cloudy']
            },
            "He told a ___ joke that made everyone laugh.": {
                'allowed': ['funny', 'hilarious', 'silly', 'stupid', 'clever', 'good', 'bad', 'dumb']
            },
            "The soup was too ___ to eat.": {
                'allowed': ['hot', 'cold', 'salty', 'spicy', 'bland', 'thick', 'watery']
            }
        }

        # Check manual overrides first
        if sentence_template in manual_overrides:
            override = manual_overrides[sentence_template]
            if answer.lower() in override['allowed']:
                return JsonResponse({
                    'valid': True, 
                    'ai_reply': 'yes (manual override)',
                    'debug_info': f"Manual override matched for: {answer}"
                })

        # Basic word validation
        if not re.match(r'^[a-zA-Z\s]+$', answer):
            return JsonResponse({
                'valid': False, 
                'ai_reply': 'no (invalid characters)',
                'debug_info': "Answer contains invalid characters"
            })

        # Try Django settings first (where your key is), then environment variables
        api_key = getattr(django_settings, 'OPENROUTER_API_KEY', None)
        if not api_key:
            api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            # Try fallback API keys
            api_key = os.getenv("OPENROUTER_API_KEY2") or os.getenv("OPENROUTER_API_KEY4")
        
        if not api_key:
            return JsonResponse({
                'error': {
                    'message': "No API key found. Please check Django settings or environment variables.",
                    'code': 500
                }
            }, status=500)
        
        # Clean the API key
        api_key = api_key.strip()
        print(f"DEBUG: Using API key (length: {len(api_key)}, starts with: {api_key[:15]}...)")

        # Improved prompt for adjective validation
        full_sentence = sentence_template.replace("___", answer)
        prompt = f'''
You are validating a student's answer for a fill-in-the-blank adjective exercise.

SENTENCE: "{sentence_template}"
STUDENT ANSWER: "{answer}"

Validation rules:
1. The word must be spelled correctly
2. The word must be a valid adjective (descriptive word)
3. The adjective must make logical sense in the sentence context. For example, if the sentence is about weather, only adjectives that describe weather are valid. If the sentence is about a person, only adjectives that describe people are valid. Do not accept adjectives that do not fit the meaning of the sentence.
4. Accept reasonable answers even if not the most obvious choice, as long as they're valid adjectives that fit the sentence context.

Examples of valid adjectives:
happy, sad, big, small, red, blue, fast, slow, beautiful, ugly, hot, cold, etc.

IMPORTANT: Only respond with exactly "VALID" or "INVALID" - no other text.
        '''.strip()

        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://your-app-domain.com",
            "X-Title": "Adjective Validator"
        }
        payload = {
            "model": "openai/gpt-4o-mini",
            "messages": [{"role": "user", "content": prompt}],
            "temperature": 0.1,
            "max_tokens": 10,
            "top_p": 1.0
        }

        response = requests.post(url, headers=headers, json=payload, timeout=15)
        
        if response.status_code != 200:
            print(f"Response content: {response.text}")
            return JsonResponse({
                'error': f"API request failed with status {response.status_code}: {response.text}"
            }, status=500)
        response.raise_for_status()

        ai_reply = response.json()['choices'][0]['message']['content'].strip()
        ai_reply_clean = ai_reply.strip().lower()
        if ai_reply_clean == 'valid':
            is_valid = True
        elif ai_reply_clean == 'invalid':
            is_valid = False
        else:
            print(f"Unclear AI response: {ai_reply}, treating as invalid")
            is_valid = False

        return JsonResponse({
            'valid': is_valid, 
            'ai_reply': ai_reply,
            'debug_info': f"Clean reply: {ai_reply_clean}, Full sentence: {full_sentence}"
        })

    except requests.exceptions.RequestException as e:
        print(f"Request error: {str(e)}")
        return JsonResponse({'error': f"Request failed: {str(e)}"}, status=500)
    except KeyError as e:
        print(f"API response error: {str(e)}")
        return JsonResponse({'error': "Invalid API response format"}, status=500)
    except Exception as e:
        print(f"Unexpected error: {str(e)}")
        return JsonResponse({'error': f"Unexpected error: {str(e)}"}, status=500)