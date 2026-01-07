from django.db import models

class AdjectiveQuestion(models.Model):
    sentence = models.TextField()
    adjectives = models.JSONField()  # Stores a list of adjectives like ["blue", "sunny"]

    def __str__(self):
        return self.sentence[:50]  # Display first part of sentence
