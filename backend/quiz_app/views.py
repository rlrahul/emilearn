from django.shortcuts import render
from django.http import JsonResponse, HttpResponse
from django.views.decorators.http import require_http_methods
from django.views.decorators.csrf import csrf_exempt
from django.utils import timezone
from django.conf import settings
from django.contrib.auth import get_user_model
from django.views.decorators.http import  require_GET

import traceback
import requests
from .models import Question, UserQuestionSession
import json
import os
import base64
import logging


User = get_user_model()
logger = logging.getLogger(__name__)



user_name = "Punith"

def generate_elevenlabs_speech(text, voice_type="child_friendly"):
    """
    Generate TTS audio using ElevenLabs API.
    Returns the audio content as bytes.
    """
    try:
        # Check if settings are available
        if not hasattr(settings, 'ELEVENLABS_API_KEY') or not settings.ELEVENLABS_API_KEY:
            logger.error("ElevenLabs API key not configured")
            raise Exception("ElevenLabs API key not configured")
        
        if not hasattr(settings, 'ELEVENLABS_VOICE_ID') or not settings.ELEVENLABS_VOICE_ID:
            logger.error("ElevenLabs Voice ID not configured")
            raise Exception("ElevenLabs Voice ID not configured")

        url = f"https://api.elevenlabs.io/v1/text-to-speech/{settings.ELEVENLABS_VOICE_ID}"
        headers = {
            "Accept": "audio/mpeg",
            "Content-Type": "application/json",
            "xi-api-key": settings.ELEVENLABS_API_KEY
        }
        
        # Voice settings based on voice_type
        voice_settings = {
            "stability": 0.15,
            "similarity_boost": 0.15,
            "style": 0.15,
            "use_speaker_boost": True,
            "speaking_rate": 0.7
        }
        
        data = {
            "text": text,
            "model_id": "eleven_monolingual_v1",
            "voice_settings": voice_settings
        }

        logger.info(f"Calling ElevenLabs API for: {text}")
        logger.info(f"Using voice ID: {settings.ELEVENLABS_VOICE_ID}")

        response = requests.post(url, json=data, headers=headers, timeout=30)

        if response.status_code == 200:
            return response.content
        elif response.status_code == 429:
            logger.warning("ElevenLabs API rate limit exceeded")
            raise Exception("Rate limit exceeded. Please try again later.")
        else:
            # Try to parse error response to check for quota exceeded
            try:
                error_data = response.json()
                if isinstance(error_data, dict):
                    detail = error_data.get('detail', {})
                    if isinstance(detail, dict) and detail.get('status') == 'quota_exceeded':
                        message = detail.get('message', 'Quota exceeded')
                        logger.warning(f"ElevenLabs API quota exceeded: {message}")
                        raise Exception(f"QUOTA_EXCEEDED: {message}")
            except (json.JSONDecodeError, AttributeError):
                pass  # If we can't parse JSON, fall through to generic error
            
            error_message = f"ElevenLabs API error (status {response.status_code}): {response.text}"
            logger.error(error_message)
            logger.error(f"Request URL: {url}")
            logger.error(f"Request data: {data}")
            raise Exception(f"ElevenLabs API returned status {response.status_code}: {response.text[:200]}")

    except requests.exceptions.Timeout:
        logger.error("ElevenLabs API request timed out")
        raise Exception("Request timed out. Please try again later.")
    except requests.exceptions.RequestException as e:
        logger.error(f"Request error during TTS generation: {e}", exc_info=True)
        raise Exception(f"Failed to generate audio: {str(e)}")
    except Exception as e:
        logger.error(f"Error during TTS generation: {e}", exc_info=True)
        raise

#function for the intro video hello name
@csrf_exempt
@require_http_methods(["POST"]) # Using POST is better as it can carry a name in the body
def generate_greeting_audio(request):
    """
    API endpoint to generate a "Hello {name}!" audio greeting.
    Receives the name in a JSON POST request.
    Example Request Body: { "name": "Amal" }
    """
    try:
        # Get the name from the request body
        data = json.loads(request.body)
        user_name = data.get('name')

        if not user_name:
            # If no name is provided in the request, send an error
            return JsonResponse({"error": "A 'name' is required in the request body."}, status=400)

        # Construct the greeting text
        greeting_text = f"Hello {user_name}!"

        # Call your existing function to get the audio from ElevenLabs
        audio_content = generate_elevenlabs_speech(text=greeting_text, voice_type="child_friendly")

        # Return the audio as a response
        response = HttpResponse(audio_content, content_type="audio/mpeg")
        return response

    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON in request body.'}, status=400)
    except Exception as e:
        logger.error(f"Error in generate_greeting_audio: {e}")
        return JsonResponse({"error": str(e)}, status=500)

@csrf_exempt
@require_GET
def tts_view(request):
    """
    Django API endpoint that generates personalized TTS audio on-demand.
    """
    text = request.GET.get("text")
    voice_type = request.GET.get("voice_type", "child_friendly")
    user_name_param = request.GET.get("user_name", "Friend") # Default to "Friend" if no name

    if not text:
        return JsonResponse({"error": "Missing 'text' parameter"}, status=400)

    try:
        # Personalize the text by replacing placeholders with user name
        personalized_text = text.replace("{user_name}", user_name_param)
        personalized_text = personalized_text.replace("{name}", user_name_param)

        # Generate audio content directly without caching
        audio_content = generate_elevenlabs_speech(personalized_text, voice_type=voice_type)

        # Return the generated audio
        return HttpResponse(audio_content, content_type="audio/mpeg")

    except Exception as e:
        error_message = str(e)
        logger.error(f"Error during TTS generation: {error_message}", exc_info=True)
        
        # Handle quota exceeded specifically
        if "QUOTA_EXCEEDED" in error_message:
            return JsonResponse({
                "error": "TTS service quota exceeded. Greeting audio is temporarily unavailable.",
                "quota_exceeded": True
            }, status=402)  # 402 Payment Required
        
        # Handle rate limiting specifically
        if "rate limit" in error_message.lower() or "429" in error_message:
            return JsonResponse({"error": "Rate limit exceeded. Please try again later."}, status=429)
        
        # Return error response
        import traceback
        error_details = traceback.format_exc()
        logger.error(f"Full traceback: {error_details}")
        return JsonResponse({
            "error": error_message,
            "details": error_details if settings.DEBUG else None
        }, status=500)


def get_difficulty_filter_for_age_category(age_category):
    """
    Get the difficulty levels allowed for a given age category.
    Year 1: easy and medium
    Year 2: medium and hard
    """
    if age_category == 'year_1':
        return ['easy', 'medium']
    elif age_category == 'year_2':
        return ['medium', 'hard']
    else:
        # Default to year_1 if age_category is not set or invalid
        return ['easy', 'medium']


@csrf_exempt
@require_http_methods(["POST", "GET"])
def get_random_questions(request):
    """
    API endpoint to get 3 random questions (one from each category: person, place, thing)
    Excludes questions already shown to the user in previous sessions
    """
    try:
        # Get data from request
        if request.method == 'POST':
            data = json.loads(request.body) if request.body else {}
            username = data.get('username')
            age_category = data.get('age_category')
        else:
            username = request.GET.get('username')
            age_category = request.GET.get('age_category')
        
        if not username:
            return JsonResponse({
                'error': 'Username is required',
                'success': False
            }, status=400)
        
        # Get or create user
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return JsonResponse({
                'error': f'User with username "{username}" not found',
                'success': False
            }, status=404)
        
        # If age_category not provided, derive from user's year_group
        if not age_category:
            age_category = f'year_{user.year_group}'
        
        # Get all questions the user has seen before (across all sessions)
        # This ensures no repetition when user restarts
        seen_question_ids = set()
        all_previous_sessions = UserQuestionSession.objects.filter(
            user=user
        ).prefetch_related('questions')
        
        for session in all_previous_sessions:
            seen_question_ids.update(session.questions.values_list('id', flat=True))
        
        # Get difficulty filter based on user's age category
        allowed_difficulties = get_difficulty_filter_for_age_category(age_category)
        
        # Check if user has seen all available questions in the database (filtered by age category)
        all_active_questions = Question.objects.filter(
            is_active=True,
            difficulty__in=allowed_difficulties
        )
        all_active_question_ids = set(all_active_questions.values_list('id', flat=True))
        
        # If user has seen all questions, reset their session history
        # Only reset if there are active questions and user has seen all of them
        if all_active_question_ids and seen_question_ids and seen_question_ids >= all_active_question_ids:
            # User has seen all questions - reset their session history
            UserQuestionSession.objects.filter(user=user).delete()
            seen_question_ids = set()  # Clear seen questions to start fresh
        
        # Get available questions for each category, excluding seen ones
        # CRITICAL: Must get exactly one question from each category (person, place, thing)
        categories = ['person', 'place', 'thing']
        selected_questions = []
        
        for category in categories:
            # Get active questions for this category that haven't been seen and match age category difficulty
            available_questions = Question.objects.filter(
                category=category,
                is_active=True,
                difficulty__in=allowed_difficulties
            ).exclude(id__in=seen_question_ids)
            
            if not available_questions.exists():
                # If no unseen questions, allow seen questions (fallback) but still filter by age category
                available_questions = Question.objects.filter(
                    category=category,
                    is_active=True,
                    difficulty__in=allowed_difficulties
                )
            
            if available_questions.exists():
                # Get a random question efficiently
                # Using order_by('?') is efficient for SQLite with moderate dataset sizes
                random_question = available_questions.order_by('?').first()
                selected_questions.append(random_question)
            else:
                # No questions available for this category
                return JsonResponse({
                    'error': f'No questions available for category: {category} with difficulty {allowed_difficulties}',
                    'success': False
                }, status=404)
        
        # VALIDATION: Ensure exactly 3 questions (one from each category)
        if len(selected_questions) != 3:
            return JsonResponse({
                'error': f'Expected exactly 3 questions (one from each category), but got {len(selected_questions)}',
                'success': False
            }, status=500)
        
        # Ensure we have one of each category
        selected_categories = [q.category for q in selected_questions]
        if set(selected_categories) != set(categories):
            return JsonResponse({
                'error': f'Questions must include one person, one place, and one thing. Got: {selected_categories}',
                'success': False
            }, status=500)
        
        # Order questions by category: person, place, thing
        category_order = {'person': 0, 'place': 1, 'thing': 2}
        selected_questions.sort(key=lambda q: category_order.get(q.category, 999))
        
        # End any existing active session for this user (restart scenario)
        UserQuestionSession.objects.filter(
            user=user,
            is_active=True
        ).update(
            is_active=False,
            session_ended_at=timezone.now()
        )
        
        # Create a new active session for this user
        active_session = UserQuestionSession.objects.create(
            user=user,
            session_started_at=timezone.now(),
            is_active=True
        )
        
        # Add selected questions to the session
        active_session.questions.add(*selected_questions)
        
        # Prepare response data
        questions_data = []
        for question in selected_questions:
            question_data = {
                'id': question.id,
                'category': question.category,
                'text': question.text,
                'description': question.description if question.description else None,
                'image_url': question.image.url if question.image else None,
            }
            questions_data.append(question_data)
        
        return JsonResponse({
            'success': True,
            'questions': questions_data,
            'session_id': active_session.id,
            'username': user.username
        }, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON in request body',
            'success': False
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'error': f'An error occurred: {str(e)}',
            'success': False
        }, status=500)


@csrf_exempt
@require_http_methods(["POST", "GET"])
def get_video_and_questions(request):
    """
    Combined API endpoint that returns video URL and 3 random questions
    This is called when a child logs in - returns video to play and questions to show
    """
    try:
        # Get data from request
        if request.method == 'POST':
            data = json.loads(request.body) if request.body else {}
            username = data.get('username')
            age_category = data.get('age_category')
        else:
            username = request.GET.get('username')
            age_category = request.GET.get('age_category')
        
        if not username:
            return JsonResponse({
                'error': 'Username is required',
                'success': False
            }, status=400)
        
        # Get or create user
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return JsonResponse({
                'error': f'User with username "{username}" not found',
                'success': False
            }, status=404)
        
        # If age_category not provided, derive from user's year_group
        if not age_category:
            age_category = f'year_{user.year_group}'
        
        # Get video URL (nouns 1.mp4)
        video_filename = 'nouns 1.mp4'
        video_url = f'/nouns_ai/{video_filename}'
        
        # Check if video exists in public folder
        video_path = os.path.join(settings.BASE_DIR.parent, 'frontend', 'public', 'nouns_ai', video_filename)
        if not os.path.exists(video_path):
            # Video not found, but still return the URL (frontend will handle 404)
            pass
        
        # Get all questions the user has seen before (across all sessions)
        seen_question_ids = set()
        all_previous_sessions = UserQuestionSession.objects.filter(
            user=user
        ).prefetch_related('questions')
        
        for session in all_previous_sessions:
            seen_question_ids.update(session.questions.values_list('id', flat=True))
        
        # Get difficulty filter based on user's age category
        allowed_difficulties = get_difficulty_filter_for_age_category(age_category)
        
        # Check if user has seen all available questions in the database (filtered by age category)
        all_active_questions = Question.objects.filter(
            is_active=True,
            difficulty__in=allowed_difficulties
        )
        all_active_question_ids = set(all_active_questions.values_list('id', flat=True))
        
        # If user has seen all questions, reset their session history
        # Only reset if there are active questions and user has seen all of them
        if all_active_question_ids and seen_question_ids and seen_question_ids >= all_active_question_ids:
            # User has seen all questions - reset their session history
            UserQuestionSession.objects.filter(user=user).delete()
            seen_question_ids = set()  # Clear seen questions to start fresh
        
        # Get available questions for each category, excluding seen ones
        # CRITICAL: Must get exactly one question from each category (person, place, thing)
        categories = ['person', 'place', 'thing']
        selected_questions = []
        
        for category in categories:
            # Get active questions for this category that haven't been seen and match age category difficulty
            available_questions = Question.objects.filter(
                category=category,
                is_active=True,
                difficulty__in=allowed_difficulties
            ).exclude(id__in=seen_question_ids)
            
            if not available_questions.exists():
                # If no unseen questions, allow seen questions (fallback) but still filter by age category
                available_questions = Question.objects.filter(
                    category=category,
                    is_active=True,
                    difficulty__in=allowed_difficulties
                )
            
            if available_questions.exists():
                # Get a random question efficiently
                random_question = available_questions.order_by('?').first()
                selected_questions.append(random_question)
            else:
                # No questions available for this category
                return JsonResponse({
                    'error': f'No questions available for category: {category} with difficulty {allowed_difficulties}',
                    'success': False
                }, status=404)
        
        # VALIDATION: Ensure exactly 3 questions (one from each category)
        if len(selected_questions) != 3:
            return JsonResponse({
                'error': f'Expected exactly 3 questions (one from each category), but got {len(selected_questions)}',
                'success': False
            }, status=500)
        
        # Ensure we have one of each category
        selected_categories = [q.category for q in selected_questions]
        if set(selected_categories) != set(categories):
            return JsonResponse({
                'error': f'Questions must include one person, one place, and one thing. Got: {selected_categories}',
                'success': False
            }, status=500)
        
        # Order questions by category: person, place, thing
        category_order = {'person': 0, 'place': 1, 'thing': 2}
        selected_questions.sort(key=lambda q: category_order.get(q.category, 999))
        
        # End any existing active session for this user (restart scenario)
        UserQuestionSession.objects.filter(
            user=user,
            is_active=True
        ).update(
            is_active=False,
            session_ended_at=timezone.now()
        )
        
        # Create a new active session for this user
        active_session = UserQuestionSession.objects.create(
            user=user,
            session_started_at=timezone.now(),
            is_active=True
        )
        
        # Add selected questions to the session
        active_session.questions.add(*selected_questions)
        
        # Prepare response data
        questions_data = []
        for question in selected_questions:
            question_data = {
                'id': question.id,
                'category': question.category,
                'text': question.text,
                'description': question.description if question.description else None,
                'image_url': question.image.url if question.image else None,
            }
            questions_data.append(question_data)
        
        return JsonResponse({
            'success': True,
            'video_url': video_url,
            'video_filename': video_filename,
            #'questions': questions_data,
            'session_id': active_session.id,
            'username': user.username
        }, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON in request body',
            'success': False
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'error': f'An error occurred: {str(e)}',
            'success': False
        }, status=500)


@csrf_exempt
@require_http_methods(["POST"])
def end_session(request):
    """
    API endpoint to end a user's active session
    This marks the session as inactive and records the end time
    """
    try:
        data = json.loads(request.body) if request.body else {}
        username = data.get('username')
        
        if not username:
            return JsonResponse({
                'error': 'Username is required',
                'success': False
            }, status=400)
        
        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return JsonResponse({
                'error': f'User with username "{username}" not found',
                'success': False
            }, status=404)
        
        # End all active sessions for this user
        active_sessions = UserQuestionSession.objects.filter(
            user=user,
            is_active=True
        )
        
        ended_count = active_sessions.update(
            is_active=False,
            session_ended_at=timezone.now()
        )
        
        return JsonResponse({
            'success': True,
            'message': f'Ended {ended_count} active session(s) for user {username}',
            'sessions_ended': ended_count
        }, status=200)
        
    except json.JSONDecodeError:
        return JsonResponse({
            'error': 'Invalid JSON in request body',
            'success': False
        }, status=400)
    except Exception as e:
        return JsonResponse({
            'error': f'An error occurred: {str(e)}',
            'success': False
        }, status=500)

   
@csrf_exempt
@require_http_methods(["POST"])
def get_session_questions(request):
    """
    Get questions for a session to pass to the agent
    """
    try:
        data = json.loads(request.body)
        session_id = data.get('session_id')
        
        if not session_id:
            return JsonResponse({'error': 'session_id is required', 'success': False}, status=400)
        
        session = UserQuestionSession.objects.select_related('user').prefetch_related('questions').get(
            id=session_id,
            is_active=True
        )
        
        questions = session.questions.all()
        
        # VALIDATION: Ensure exactly 3 questions (one from each category)
        if questions.count() != 3:
            return JsonResponse({
                'error': f'Expected exactly 3 questions in session, but found {questions.count()}',
                'success': False
            }, status=500)
        
        # Ensure we have one of each category
        question_categories = list(questions.values_list('category', flat=True))
        expected_categories = {'person', 'place', 'thing'}
        if set(question_categories) != expected_categories:
            return JsonResponse({
                'error': f'Session must include one person, one place, and one thing. Got: {question_categories}',
                'success': False
            }, status=500)
        
        # Order questions by category: person, place, thing
        category_order = {'person': 0, 'place': 1, 'thing': 2}
        questions = sorted(questions, key=lambda q: category_order.get(q.category, 999))
        
        questions_data = []
        
        for q in questions:
            image_data = None
            
            if q.image:
                try:
                    # Get the full file path from the media folder
                    # q.image.path gives the absolute path to the file
                    image_path = q.image.path
                    
                    # Check if file exists
                    if os.path.exists(image_path):
                        # Read the image file
                        with open(image_path, 'rb') as image_file:
                            image_binary = image_file.read()
                            
                        # Encode to base64
                        image_base64 = base64.b64encode(image_binary).decode('utf-8')
                        
                        # Get file extension to determine MIME type
                        file_extension = os.path.splitext(image_path)[1].lower()
                        mime_type_map = {
                            '.jpg': 'image/jpeg',
                            '.jpeg': 'image/jpeg',
                            '.png': 'image/png',
                            '.gif': 'image/gif',
                            '.webp': 'image/webp',
                            '.svg': 'image/svg+xml',
                            '.bmp': 'image/bmp'
                        }
                        mime_type = mime_type_map.get(file_extension, 'image/jpeg')
                        
                        # Create base64 data URI
                        image_data = f"data:{mime_type};base64,{image_base64}"
                        
                        print(f"✅ Successfully loaded image for question {q.id}: {q.image.name}")
                    else:
                        print(f"⚠️ Image file not found: {image_path}")
                        
                except Exception as img_error:
                    print(f"❌ Error loading image for question {q.id}: {img_error}")
                    traceback.print_exc()
                    image_data = None
            
            questions_data.append({
                'id': q.id,
                'text': q.text,
                'description': q.description if q.description else None,
                'category': q.category,
                'image_data': image_data  # Base64 encoded image
            })
        
        return JsonResponse({
            'success': True,
            'questions': questions_data,
            'username': session.user.username
        })
        
    except UserQuestionSession.DoesNotExist:
        return JsonResponse({'error': 'Session not found', 'success': False}, status=404)
    except Exception as e:
        print(f"❌ Error in get_session_questions: {e}")
        traceback.print_exc()
        return JsonResponse({'error': str(e), 'success': False}, status=500)