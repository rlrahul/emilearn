# views.py
from django.views.decorators.csrf import csrf_exempt
from django.http import JsonResponse
import requests, os, json
from dotenv import load_dotenv

load_dotenv()

@csrf_exempt
def validate_proper_nouns(request):
    # Handle CORS preflight
    if request.method == 'OPTIONS':
        response = JsonResponse({})
        response['Access-Control-Allow-Origin'] = '*'
        response['Access-Control-Allow-Methods'] = 'POST, OPTIONS'
        response['Access-Control-Allow-Headers'] = 'Content-Type'
        return response

    if request.method != 'POST':
        response = JsonResponse({'error': 'Invalid request method.'}, status=400)
        response['Access-Control-Allow-Origin'] = '*'
        return response

    try:
        body = json.loads(request.body)
        answer = body.get('answer', '').strip()
        question = body.get('question', '').strip()
        expected_type = body.get('expected_type', '').strip()
        if not answer:
            resp = JsonResponse({'error': "Field 'answer' is required."}, status=400)
            resp['Access-Control-Allow-Origin'] = '*'
            return resp

        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            resp = JsonResponse({'error': "API key not found."}, status=500)
            resp['Access-Control-Allow-Origin'] = '*'
            return resp

        # --- Build a prompt that forces a strict JSON response ---
        prompt = (
            f'Check whether "{answer}" is a proper noun in English and is a valid answer to the following question: "{question}". '
            f'The expected type of answer is: {expected_type}.\n'
            'Respond ONLY with valid JSON in this exact format:\n'
            '```json\n'
            '{ "is_valid": true }\n'
            '```'
        )

        url = "https://openrouter.ai/api/v1/chat/completions"
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model":       "openai/gpt-4o",
            "messages":    [{"role": "user", "content": prompt}],
            "temperature": 0,
            "max_tokens":  16
        }

        llm_resp = requests.post(url, headers=headers, json=payload, timeout=10)
        llm_resp.raise_for_status()
        raw = llm_resp.json()['choices'][0]['message']['content'].strip()

        # --- Extract the JSON substring between the first { and last } ---
        start = raw.find('{')
        end   = raw.rfind('}') + 1
        json_str = raw[start:end]

        parsed = json.loads(json_str)
        is_valid = bool(parsed.get("is_valid", False))

        resp = JsonResponse({'valid': is_valid})
        resp['Access-Control-Allow-Origin'] = '*'
        return resp

    except json.JSONDecodeError:
        resp = JsonResponse({'error': 'Failed to parse JSON from LLM response.'}, status=500)
        resp['Access-Control-Allow-Origin'] = '*'
        return resp

    except requests.exceptions.RequestException as e:
        resp = JsonResponse({'error': f"LLM request failed: {str(e)}"}, status=500)
        resp['Access-Control-Allow-Origin'] = '*'
        return resp

    except Exception as e:
        resp = JsonResponse({'error': f"Unexpected error: {str(e)}"}, status=500)
        resp['Access-Control-Allow-Origin'] = '*'
        return resp
