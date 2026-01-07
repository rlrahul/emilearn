from django.contrib import admin
from django.urls import path
from .views import  ValidateCommandView 
from . import views

urlpatterns = [
    path('validate-command/', ValidateCommandView.as_view(), name='validate-command'),
]