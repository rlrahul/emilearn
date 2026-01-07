from django.shortcuts import render
import os
import requests
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from dotenv import load_dotenv
import re
import json

load_dotenv()

@csrf_exempt
def validate_adjective_sentence(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            word = data.get('word')
            sentence = data.get('sentence')
            attempt_count = data.get('attempt_count', 1)

            if not word or not sentence:
                return JsonResponse({'error': 'Adjective and sentence are required.'}, status=400)

            # Collect basic rule violations (but don't return immediately)
            basic_errors = []
            basic_highlights = []
            
            # Check for missing adjective
            missing_adjective = False
            if word.lower() not in sentence.lower():
                basic_errors.append(f'The adjective "{word}" is missing.')
                basic_highlights.append(word)
                missing_adjective = True
            
            # Check capitalization
            capitalization_error = False
            if sentence and not sentence[0].isupper():
                first_word = sentence.split()[0] if sentence.split() else sentence
                basic_errors.append('The sentence must start with a capital letter.')
                basic_highlights.append(first_word)
                capitalization_error = True
            
            # Check punctuation
            punctuation_error = False
            if not sentence.strip().endswith('.'):
                words_in_sentence = sentence.strip().split()
                last_word = words_in_sentence[-1] if words_in_sentence else sentence.strip()
                basic_errors.append('The sentence must end with a full stop.')
                basic_highlights.append(last_word)
                punctuation_error = True

            # AI-based grammar/meaning/spelling check (always run this)
            api_key = os.getenv('OPENROUTER_API_KEY')
            
            if not api_key:
                # If no API key, just return basic errors
                if basic_errors:
                    return JsonResponse({
                        'result': ' '.join(basic_errors),
                        'highlight_words': basic_highlights,
                        'error_type': 'basic_rules'
                    })
                else:
                    return JsonResponse({
                        'result': 'Valid',
                        'highlight_words': [],
                        'error_type': 'none'
                    })
            
            url = "https://openrouter.ai/api/v1/chat/completions"
            headers = {
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
                "HTTP-Referer": "https://your-app-domain.com",
                "X-Title": "Adjective Validator"
            }

            prompt = (
                "You are an English teacher. Check the student's sentence for spelling, grammar, and adjective usage only. IGNORE capitalization and punctuation.\n\n"
                "If the sentence is perfect, respond with exactly: VALID\n\n"
                "If there are issues, respond with a JSON object:\n"
                '{"spelling_errors": [{"wrong": "fighte", "correct": "fight"}], "grammar_issues": ["brief issue"], "adjective_issues": ["brief issue"]}\n\n'
                "For spelling errors, provide both the wrong word and correct word.\n"
                "Keep all issue descriptions very short (3-5 words max).\n"
                "Examples:\n"
                '{"spelling_errors": [{"wrong": "fighte", "correct": "fight"}, {"wrong": "runing", "correct": "running"}], "grammar_issues": [], "adjective_issues": []}\n'
                '{"spelling_errors": [], "grammar_issues": ["unclear meaning"], "adjective_issues": ["not describing noun"]}\n'
                '{"spelling_errors": [{"wrong": "wrng", "correct": "wrong"}], "grammar_issues": [], "adjective_issues": ["not describing noun"]}'
            )

            payload = {
                "model": "openai/gpt-4o-mini",
                "messages": [
                    {"role": "system", "content": prompt},
                    {"role": "user", "content": f'Adjective to use: {word}\nStudent sentence: {sentence}'}
                ]
            }

            try:
                response = requests.post(url, headers=headers, json=payload, timeout=10)
                if response.status_code == 200:
                    result_raw = response.json()['choices'][0]['message']['content'].strip()

                    # Combine basic errors with AI-detected errors
                    all_errors = basic_errors.copy()
                    all_highlights = basic_highlights.copy()
                    
                    if result_raw.strip().upper() == 'VALID':
                        # AI says valid, but we might still have basic rule violations
                        if basic_errors:
                            return JsonResponse({
                                'result': ' '.join(basic_errors),
                                'highlight_words': basic_highlights,
                                'error_type': 'basic_rules'
                            })
                        else:
                            return JsonResponse({
                                'result': 'Valid',
                                'highlight_words': [],
                                'error_type': 'none'
                            })

                    try:
                        parsed = json.loads(result_raw)
                        spelling_errors = parsed.get('spelling_errors', [])
                        grammar_issues = parsed.get('grammar_issues', [])
                        adjective_issues = parsed.get('adjective_issues', [])
                        
                        # Create short error messages in list format
                        error_messages = []
                        
                        # Add basic errors first
                        error_messages.extend(basic_errors)
                        
                        # Add AI-detected errors
                        if spelling_errors:
                            if attempt_count == 1:
                                error_messages.append("Spelling error")
                            else:
                                # Show specific spelling corrections on second attempt
                                for error in spelling_errors[:2]:  # Limit to 2 words
                                    if isinstance(error, dict):
                                        wrong_word = error.get('wrong', '')
                                        correct_word = error.get('correct', '')
                                        if wrong_word and correct_word:
                                            error_messages.append(f"'{wrong_word}' should be '{correct_word}'")
                                        else:
                                            error_messages.append(f"'{wrong_word}' is misspelled")
                                    else:
                                        # Fallback for old format
                                        error_messages.append(f"'{error}' is misspelled")
                        
                        if grammar_issues:
                            error_messages.extend(grammar_issues[:1])  # Only first grammar issue
                        
                        if adjective_issues:
                            error_messages.extend(adjective_issues[:1])  # Only first adjective issue
                        
                        # Combine all error words for highlighting
                        highlight_words = basic_highlights.copy()
                        for error in spelling_errors:
                            if isinstance(error, dict):
                                highlight_words.append(error.get('wrong', ''))
                            else:
                                highlight_words.append(error)
                        
                        # Remove empty strings and duplicates
                        unique_highlights = list(dict.fromkeys([word for word in highlight_words if word]))
                        
                        return JsonResponse({
                            'result': error_messages,  # Return as list
                            'highlight_words': unique_highlights,
                            'error_type': 'multiple' if len(error_messages) > 1 else 'single'
                        })
                            
                    except json.JSONDecodeError as e:
                        # Fallback - return basic errors only
                        return JsonResponse({
                            'result': basic_errors if basic_errors else ["Check spelling and grammar"],
                            'highlight_words': basic_highlights,
                            'error_type': 'basic_rules'
                        })

                # If API request failed, return basic errors if any
                if basic_errors:
                    return JsonResponse({
                        'result': basic_errors,
                        'highlight_words': basic_highlights,
                        'error_type': 'basic_rules'
                    })
                else:
                    return JsonResponse({
                        'result': ["Connection error"],
                        'highlight_words': [],
                        'error_type': 'error'
                    })

            except Exception as e:
                # If there's an exception with API, return basic errors if any
                if basic_errors:
                    return JsonResponse({
                        'result': basic_errors,
                        'highlight_words': basic_highlights,
                        'error_type': 'basic_rules'
                    })
                else:
                    return JsonResponse({
                        'result': ["Check your sentence"],
                        'highlight_words': [],
                        'error_type': 'error'
                    })

        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON in request body'}, status=400)
        except Exception as e:
            return JsonResponse({'error': f'Server error: {str(e)}'}, status=500)

    return JsonResponse({'error': 'Invalid request method'}, status=405)