
from django.urls import path
from .views import GrammarCheckView

urlpatterns = [
    path('grammar-check/', GrammarCheckView.as_view(), name='grammar-check'),
]