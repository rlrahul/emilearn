from rest_framework import serializers
from .models import AdjectiveQuestion

class AdjectiveQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdjectiveQuestion
        fields = ['id', 'sentence', 'adjectives']
