from django.shortcuts import render

# Create your views here.
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

# Hardcoded data
QUESTIONS = [
    {
        "id": 3,
        "sentence": "This morning, my brother and I visited the library. We each picked a book to read. His was about dinosaurs, and her choice was a mystery story. There were some new magazines on that table near the window. I asked if we could take any home. The librarian said we could borrow these for a week. Every student must return their books on time.",
        "articles": ["my", "the", "a", "his","her", "that", "some", "any", "these", "their","every"]
    },
]

@api_view(['GET'])
@permission_classes([AllowAny])
def get_all_questions(request):
    return Response(QUESTIONS)

@api_view(['GET'])
@permission_classes([AllowAny])
def get_question_by_id(request, pk):
    question = next((q for q in QUESTIONS if q["id"] == pk), None)
    if question:
        return Response(question)
    return Response({"error": "Not found"}, status=404)
