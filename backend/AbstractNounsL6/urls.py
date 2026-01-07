from django.urls import path
from . import views

urlpatterns = [
    path('', views.AbstractNounsL6.as_view(), name='AbstractNounsL6'),
]
