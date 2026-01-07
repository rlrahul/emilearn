from django.urls import path
from .views import validate_adjective

urlpatterns = [
    path('validate/', validate_adjective, name='validate_adjective'),
]