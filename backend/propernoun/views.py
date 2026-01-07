from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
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

        # Enhanced manual overrides for common problematic cases
        manual_overrides = {
            "My favourite ___ is chocolate cake.": {
                'allowed': ['cake', 'dessert', 'sweet', 'treat', 'food', 'snack', 'pastry', 'thing'],
                'type': 'thing'
            },
            "The ___ gave us homework to complete.": {
                'allowed': ['teacher', 'professor', 'instructor', 'tutor', 'educator', 'coach'],
                'type': 'person'
            },
            "I saw a swan swimming in the ___.": {
                'allowed': ['lake', 'pond', 'river', 'water', 'pool', 'stream', 'bay', 'ocean'],
                'type': 'place'
            },
            "We visited the ___ to see animals.": {
                'allowed': ['zoo', 'farm', 'safari', 'park', 'sanctuary', 'aquarium', 'reserve'],
                'type': 'place'
            },
            "The ___ ran the fastest in the race.": {
                'allowed': ['runner', 'athlete', 'boy', 'girl', 'child', 'student', 'person', 'man', 'woman'],
                'type': 'person'
            },
            "I packed my ___ in my school bag.": {
                'allowed': ['books', 'lunch', 'homework', 'pencils', 'supplies', 'things', 'stuff', 'items'],
                'type': 'thing'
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

        # Check if proper noun starts with capital letter
        if expected_type == "proper noun":
            # Split the answer into words and check if each word starts with capital
            words = answer.strip().split()
            if not all(word[0].isupper() for word in words if word):
                # Create correctly capitalized version
                correct_format = ' '.join(word.capitalize() for word in words)
                return JsonResponse({
                    'valid': False, 
                    'ai_reply': 'no (capitalization)',
                    'debug_info': "Proper nouns must start with capital letters",
                    'feedback_type': 'capitalization',
                    'user_input': answer,
                    'correct_format': correct_format
                })

        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            # Try fallback API keys
            api_key = os.getenv("OPENROUTER_API_KEY") or os.getenv("OPENROUTER_API_KEY") or os.getenv("OPENROUTER_API_KEY")
            if not api_key:
                return JsonResponse({'error': "No API key found. Please check environment variables."}, status=500)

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
            print(f"Response content: {response.text}")
            return JsonResponse({
                'error': f"API request failed with status {response.status_code}: {response.text}"
            }, status=500)
        response.raise_for_status()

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