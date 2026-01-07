from django.urls import path
from .views import validate_proper_nouns

urlpatterns = [
    path('look/', validate_proper_nouns, ),
]
