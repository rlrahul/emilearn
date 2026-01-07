from django.urls import path
from . import views

urlpatterns = [
    path('questions/random/', views.get_random_questions, name='get_random_questions'),
    path('video-questions/', views.get_video_and_questions, name='get_video_and_questions'),
    path('session/end/', views.end_session, name='end_session'),
    path('session/questions/', views.get_session_questions, name='get_session_questions'),
    path('tts/', views.tts_view, name='tts'),  # ElevenLabs TTS endpoint
    path('generate-greeting/', views.generate_greeting_audio, name='generate_greeting_audio')#hello name greeting
]