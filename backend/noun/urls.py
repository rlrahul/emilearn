from django.urls import path
from .views import validate_noun

urlpatterns = [
    path('validate-noun/', validate_noun ),
]
