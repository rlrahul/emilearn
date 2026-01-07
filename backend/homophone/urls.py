from django.contrib import admin
from django.urls import path
from .views import GrammarCheckView

urlpatterns = [
    path('check/', GrammarCheckView.as_view(), name='grammar-check'),
    
]