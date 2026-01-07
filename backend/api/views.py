from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny

# Hardcoded data
QUESTIONS = [
    
    {
        "id": 3,
        "sentence": "One sunny morning, Mia put on her blue backpack and walked to the old, twisted tree near her school. She saw a small, furry kitten under a wooden bench. The gentle animal looked at her with bright, curious eyes and meowed softly.",
        "adjectives": [ "sunny", "blue", "old", "twisted", "small", "furry", "wooden", "gentle", "bright", "curious"]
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
