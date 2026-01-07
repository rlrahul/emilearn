from django.shortcuts import render
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
from django.conf import settings
import requests
import json
import os
import re

OPENROUTER_API_KEY = getattr(settings, "OPENROUTER_API_KEY", os.getenv("OPENROUTER_API_KEY"))
OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions'


@csrf_exempt
def validate_adjective(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'POST request required.'}, status=400)

    try:
        data = json.loads(request.body)
        sentence = data.get('sentence', '').strip()
        adjective = data.get('adjective', '').strip()
        user_answer = data.get('userAnswer', '').strip()
        attempt = int(data.get('attempt', 1))

        if not sentence or not adjective or not user_answer:
            return JsonResponse({
                'success': False,
                'positive': False,
                'message': 'Please provide all required fields.'
            }, status=400)

        # Basic validation: check if user_answer is a valid adjective (simple check)
        # You can expand this with a list or external API if needed
        if not user_answer.isalpha():
            return JsonResponse({
                'success': False,
                'positive': False,
                'message': 'Please enter a valid adjective.'
            }, status=200)

        # If API key is not set, fallback success
        if not OPENROUTER_API_KEY:
            return JsonResponse({
                'success': True,
                'positive': True,
                'message': 'Good job! (Advanced checking unavailable)'
            }, status=200)

        # Prepare prompt for OpenRouter
        base_prompt = (
            "You are a friendly English teacher helping children aged 8-10 improve their writing. "
            f"The child was shown a sentence: '{sentence}' with the adjective '{adjective}'. "
            f"The child replaced the adjective with: '{user_answer}'. "
            "Is the adjective entered by the child is an adjective? "
            "Reply with 'CORRECT:' if yes, or 'INCORRECT:' if not. "
            "Give a short explanation that is one sentence long and child-friendly."
        )

        headers = {
            'Authorization': f'Bearer {OPENROUTER_API_KEY}',
            'Content-Type': 'application/json',
        }

        payload = {
            "model": "anthropic/claude-3-haiku",
            "messages": [{"role": "user", "content": base_prompt}],
            "temperature": 0.3
        }

        try:
            response = requests.post(
                OPENROUTER_URL,
                headers=headers,
                json=payload,
                timeout=10
            )

            if response.status_code != 200:
                return JsonResponse({
                    'success': True,
                    'positive': True,
                    'message': 'Nice try! (Our checker is busy)'
                }, status=200)

            result = response.json()
            reply = result.get('choices', [{}])[0].get('message', {}).get('content', '').strip()

            def limit_sentences(text, max_sentences=2):
                sentences = re.split(r'(?<=[.!?])\s+', text)
                sentences = [s.strip() for s in sentences if s.strip()]
                return ' '.join(sentences[:max_sentences])

            if reply.startswith('CORRECT:'):
                is_positive = True
                message = reply.replace('CORRECT:', '').strip()
                if not message:
                    message = "Great job! Your adjective is perfect!"
                message = limit_sentences(message)
            elif reply.startswith('INCORRECT:'):
                is_positive = False
                message = reply.replace('INCORRECT:', '').strip()
                if not message:
                    message = "Good try! Let's make it even better."
                message = limit_sentences(message)
            else:
                positive_keywords = [
                    'great', 'good', 'perfect', 'excellent', 'well done',
                    'correct', 'awesome', 'wonderful', 'nice', 'fantastic'
                ]
                is_positive = any(keyword in reply.lower() for keyword in positive_keywords)
                message = limit_sentences(reply)

            return JsonResponse({
                'success': is_positive,
                'positive': is_positive,
                'message': message
            }, status=200)

        except requests.Timeout:
            return JsonResponse({
                'success': True,
                'positive': True,
                'message': 'Nice adjective! (Checker timeout)'
            }, status=200)

        except Exception as e:
            print(f"API Error: {str(e)}")
            return JsonResponse({
                'success': True,
                'positive': True,
                'message': 'Good try!'
            }, status=200)

    except json.JSONDecodeError:
        return JsonResponse({
            'success': False,
            'positive': False,
            'message': 'Invalid data sent.'
        }, status=400)

    except Exception as e:
        print(f"General Error: {str(e)}")
        return JsonResponse({
            'success': False,
            'positive': False,
            'message': 'Something went wrong. Please try again.'
        }, status=500)
