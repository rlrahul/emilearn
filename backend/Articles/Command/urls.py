from django.urls import path
from . import views

urlpatterns = [
    path('validate-command/', views.validate_command, name='validate_command'),
]