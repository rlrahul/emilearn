from django.urls import path
from . import views

urlpatterns = [
    path('api/validate-statement/', views.validate_statement, name='validate_statement'),
]