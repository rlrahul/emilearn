from django.contrib import admin
from .models import Question, UserQuestionSession


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ('text', 'category', 'difficulty', 'is_active', 'created_at', 'updated_at')
    list_filter = ('category', 'difficulty', 'is_active', 'created_at')
    search_fields = ('text', 'description')
    list_editable = ('is_active',)
    ordering = ('category', 'difficulty', 'text')
    
    fieldsets = (
        ('Question Information', {
            'fields': ('category', 'difficulty', 'text', 'description', 'image')
        }),
        ('Status', {
            'fields': ('is_active',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )
    
    readonly_fields = ('created_at', 'updated_at')


@admin.register(UserQuestionSession)
class UserQuestionSessionAdmin(admin.ModelAdmin):
    list_display = ('user', 'session_started_at', 'session_ended_at', 'is_active', 'question_count')
    list_filter = ('is_active', 'session_started_at')
    search_fields = ('user__username', 'user__email')
    readonly_fields = ('session_started_at', 'session_ended_at', 'question_count')
    filter_horizontal = ('questions',)
    
    fieldsets = (
        ('Session Information', {
            'fields': ('user', 'questions', 'is_active')
        }),
        ('Timestamps', {
            'fields': ('session_started_at', 'session_ended_at', 'question_count'),
            'classes': ('collapse',)
        }),
    )
    
    def question_count(self, obj):
        """Display the number of questions in this session"""
        return obj.questions.count()
    question_count.short_description = 'Number of Questions'
