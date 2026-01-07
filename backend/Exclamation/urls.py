from django.contrib import admin
from django.urls import path
from .views import EmotionalSentenceCheckView

urlpatterns = [
    path('check-emotion/', EmotionalSentenceCheckView.as_view(), name='emotion-check'),
]