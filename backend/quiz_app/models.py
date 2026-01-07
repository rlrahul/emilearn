from django.db import models
from django.conf import settings


class Question(models.Model):
    """Model to store questions for kids quiz"""
    
    CATEGORY_CHOICES = [
        ('person', 'Person'),
        ('place', 'Place'),
        ('thing', 'Thing'),
    ]
    
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    
    category = models.CharField(
        max_length=10,
        choices=CATEGORY_CHOICES,
        help_text="Category of the question: person, place, or thing"
    )
    difficulty = models.CharField(
        max_length=10,
        choices=DIFFICULTY_CHOICES,
        default='medium',
        help_text="Difficulty level of the question: easy, medium, or hard"
    )
    text = models.CharField(
        max_length=255,
        help_text="The question text or prompt"
    )
    description = models.TextField(
        blank=True,
        null=True,
        help_text="Description or explanation of the question (e.g., 'Who is a teacher?')"
    )
    image = models.ImageField(
        upload_to='questions/',
        blank=True,
        null=True,
        help_text="Image associated with the question"
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this question is active and can be shown"
    )
    
    class Meta:
        ordering = ['category', 'difficulty', 'text']
        indexes = [
            models.Index(fields=['category', 'is_active']),
            models.Index(fields=['difficulty', 'is_active']),
        ]
    
    def __str__(self):
        return f"{self.get_category_display()}: {self.text}"


class UserQuestionSession(models.Model):
    """Model to track which questions have been shown to users in a session"""
    
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='question_sessions',
        help_text="User who saw these questions"
    )
    questions = models.ManyToManyField(
        Question,
        related_name='user_sessions',
        help_text="Questions shown in this session"
    )
    session_started_at = models.DateTimeField(auto_now_add=True)
    session_ended_at = models.DateTimeField(null=True, blank=True)
    is_active = models.BooleanField(
        default=True,
        help_text="Whether this session is currently active"
    )
    
    class Meta:
        ordering = ['-session_started_at']
        indexes = [
            models.Index(fields=['user', 'is_active']),
        ]
    
    def __str__(self):
        return f"Session for {self.user.username} - {self.session_started_at}"
