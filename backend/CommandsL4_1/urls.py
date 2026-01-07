from django.urls import path
from . import views

urlpatterns = [
    path('', views.CommandsL4_1.as_view(), name='CommandsL4_1'),
]
