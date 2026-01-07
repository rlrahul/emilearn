from django.urls import path
from . import views

urlpatterns = [
    path('', views.NounsPhrasesL6Subskill1, name='noun_phrases_l6_subskill1'),
]
