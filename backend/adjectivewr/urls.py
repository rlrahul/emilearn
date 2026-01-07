from django.urls import path
from . import views

urlpatterns = [
    path('validate/', views.validate_adjective_sentence, name='validate_adjective_sentence'),
]