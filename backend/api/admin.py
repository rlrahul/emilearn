from django.contrib import admin
from .models import AdjectiveQuestion

@admin.register(AdjectiveQuestion)
class AdjectiveQuestionAdmin(admin.ModelAdmin):
    list_display = ('id', 'sentence')
