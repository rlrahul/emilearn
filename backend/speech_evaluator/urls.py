from django.urls import path
from .views import (
    evaluate_answer,  # Your existing view
      # NEW
)

urlpatterns = [
    # Existing endpoint
    path('evaluate-answer/', evaluate_answer, name='evaluate_answer'),
    
    # New adaptive tracking endpoints
   
]
