from django.urls import path
from . import views

urlpatterns = [
    path('', views.AbstractNounsL5.as_view(), name='AbstractNounsL5'),
]