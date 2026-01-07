from django.urls import path
from .views import validate_noun, validate_adjective

urlpatterns = [
    path('validate-noun/', validate_noun),
    path('validate-adjective/', validate_adjective),
]
