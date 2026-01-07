from django.contrib import admin
from django.urls import path
from .views import GrammarCheckView

urlpatterns = [
    path('check1/', GrammarCheckView.as_view(), name='grammar-check'),
     
]