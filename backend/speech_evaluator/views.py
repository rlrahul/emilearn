

# COMPLETE speech_evaluator/views.py
# Add this evaluate_answer function AT THE TOP of your existing views.py file

from django.shortcuts import render
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from django.contrib.auth import get_user_model
from django.utils import timezone


User = get_user_model()

# ==============================================
# ADD THIS EVALUATE_ANSWER FUNCTION FIRST
# ==============================================

@csrf_exempt
@require_http_methods(["POST", "OPTIONS"])
def evaluate_answer(request):
    """Original evaluate_answer function with adaptive tracking enhancement"""
    if request.method == "OPTIONS":
        response = JsonResponse({})
        response["Access-Control-Allow-Origin"] = "*"
        response["Access-Control-Allow-Methods"] = "POST, OPTIONS"
        response["Access-Control-Allow-Headers"] = "Content-Type"
        return response

    try:
        data = json.loads(request.body)
        user_answer = data.get("answer", "").strip()
        question = data.get("question", "").strip()
        attempt_number = int(data.get("attempt", 1))
        
        # Optional tracking parameters
        session_id = data.get("session_id")
        question_index = data.get("question_index")
        
        if not user_answer:
            response = JsonResponse({"error": "Answer cannot be empty"}, status=400)
            response["Access-Control-Allow-Origin"] = "*"
            return response

        answer_lower = user_answer.lower()
        feedback_data = {
            "user_answer": user_answer,
            "question": question,
            "feedback_level": attempt_number
        }

        def give_feedback(correct_keywords, guidance_quote, correct_response, praise_msg):
            is_correct = any(keyword in answer_lower for keyword in correct_keywords)
            feedback_data["correct_keywords"] = correct_keywords
            feedback_data["guidance_quote"] = guidance_quote

            if is_correct:
                feedback_data["feedback"] = praise_msg
            elif attempt_number == 1:
                feedback_data["feedback"] = (
                    f"Let's look back at this part of the story:\n'{guidance_quote}'\n"
                    "What do you think this tells us?"
                )
            else:
                feedback_data["feedback"] = (
                    f"Good try! Here's the answer:\n{correct_response}"
                )
            feedback_data["is_correct"] = is_correct
            return JsonResponse(feedback_data)

        # Question matching logic
        q = question.lower()

        if "what was leo like at the beginning of the story" in q:
            return give_feedback(
                correct_keywords=["youngest", "young", "timid", "shy", "scared", "afraid", "avoid", "danger"],
                guidance_quote="Leo was the youngest lion in the savannah. He was very timid and avoided danger.",
                correct_response="Leo was the youngest lion who was timid and avoided danger.",
                praise_msg="🌟 Wonderful answer! You correctly identified that Leo was timid and avoided danger."
            )

        elif "what problem did leo face in the story" in q:
            return give_feedback(
                correct_keywords=["wildebeest", "alone", "stop", "didn't notice", "did not notice", "scare"],
                guidance_quote="A group of wildebeests had wandered into the lion's territory. The other lions were too tired to notice.",
                correct_response="Leo had to face the wildebeests alone because the other lions didn't notice them.",
                praise_msg="🌟 Excellent answer! You understood that Leo faced the challenge of stopping the wildebeests alone."
            )

        elif "why do you think the lions were tired" in q:
            return give_feedback(
                correct_keywords=["hunting", "hunt", "patrol", "busy", "resting", "tired", "long day"],
                guidance_quote="One day, while the lions were resting...",
                correct_response="The lions were likely tired from hunting or doing their daily activities.",
                praise_msg="🌟 Great thinking! You understood the lions were tired from their daily activities."
            )

        elif "why do you think leo was called" in q and "bravest lion" in q:
            return give_feedback(
                correct_keywords=["roar", "loud", "scare", "wildebeest", "courage", "brave", "overcome", "fear"],
                guidance_quote="Leo gathered his courage, roared as loudly as he could, and scared the wildebeests away.",
                correct_response="Leo was called the bravest lion because he overcame his fear and scared the wildebeests away.",
                praise_msg="🌟 Amazing answer! You understood that Leo was brave and scared away the wildebeests."
            )

        else:
            feedback_data["is_correct"] = False
            feedback_data["feedback"] = (
                "Sorry, we couldn't match the question to this story. Please check the question text again."
            )
            return JsonResponse(feedback_data)

    except Exception as e:
        response = JsonResponse({"error": f"Something went wrong: {str(e)}"}, status=500)
        response["Access-Control-Allow-Origin"] = "*"
        return response


