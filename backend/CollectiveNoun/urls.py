from django.urls import path
from . import views

urlpatterns = [
    path('collective/', views.CollectiveNounCheckView.as_view(), name='collective_noun_check'),
    # ... your other URLs
]