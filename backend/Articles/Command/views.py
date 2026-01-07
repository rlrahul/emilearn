import os
import re
import requests
import logging
from typing import Dict, Any
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

logger = logging.getLogger(__name__)

# OpenRouter Configuration
OPENROUTER_API_KEY = os.getenv('OPENROUTER_API_KEY', 'mock-key-for-testing')
OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "openai/gpt-4o-mini")

# Fallback instructions for comprehensive validation
FALLBACK_INSTRUCTIONS = """
COMPREHENSIVE VALIDATION SYSTEM:

Your task is to validate if a user's sentence is a proper command that makes sense and follows basic grammar rules.

VALIDATION CRITERIA:
1. COMMAND STRUCTURE: Must be an imperative sentence (giving an order/instruction)
2. CAPITALIZATION: Must start with a capital letter
3. PUNCTUATION: Must end with a period (.) or exclamation mark (!)
4. COHERENCE: Must make logical sense and be understandable
5. CONTEXT RELEVANCE: Should relate to the image/activity shown

VALIDATION PROCESS:
1. Check if it's a command (imperative form)
2. Verify capitalization and punctuation
3. Assess if it makes logical sense
4. Determine if it matches the context

RESPONSE FORMAT (JSON):
{
  "isValid": boolean,
  "isCommand": boolean,
  "hasCorrectCapitalization": boolean,
  "hasCorrectPunctuation": boolean,
  "makesSense": boolean,
  "feedback": "Specific feedback for the user",
  "errors": ["array", "of", "specific", "errors"],
  "suggestions": "How to improve the sentence",
  "score": number (0-100)
}

EXAMPLES:
✅ Valid: "Turn on the light!" / "Put the toys in the box."
❌ Invalid: "turning on the light" (not imperative)
❌ Invalid: "turn on the light" (no capitalization)
❌ Invalid: "Turn on the light" (no punctuation)
❌ Invalid: "Elephant purple dancing" (doesn't make sense)
"""

def call_openrouter_ai(messages, model: str = OPENROUTER_MODEL, max_tokens: int = 400) -> str:
    """Call OpenRouter API with error handling"""
    try:
        headers = {
            "Authorization": f"Bearer {OPENROUTER_API_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-Title": "YEL Command Validation"
        }
        payload = {
            "model": model,
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": 0.3,
        }
        response = requests.post(OPENROUTER_URL, headers=headers, json=payload, timeout=30)
        if response.status_code == 200:
            data = response.json()
            if 'choices' in data and data['choices']:
                return data['choices'][0]['message']['content']
        else:
            logger.error(f"OpenRouter API error: {response.status_code} - {response.text}")
        return ""
    except Exception as e:
        logger.error(f"OpenRouter request error: {e}")
        return ""

def extract_json_from_response(text: str) -> Dict[str, Any]:
    """Extract JSON object from AI response"""
    if not text:
        return {}
    
    try:
        # Try to parse the entire response as JSON
        import json
        return json.loads(text)
    except:
        pass
    
    # Try to find JSON object in the text
    import re
    json_match = re.search(r'\{[\s\S]*\}', text)
    if json_match:
        try:
            import json
            return json.loads(json_match.group(0))
        except:
            pass
    
    return {}

def validate_with_ai(sentence: str, image_context: str = "") -> Dict[str, Any]:
    """Validate sentence using OpenRouter AI"""
    try:
        system_prompt = f"""
        {FALLBACK_INSTRUCTIONS}
        
        Context: The user is writing commands for images showing various activities.
        Current image context: {image_context}
        
        Validate the sentence and respond with the exact JSON format specified above.
        """
        
        user_prompt = f"""
        Please validate this sentence: "{sentence}"
        
        Check if it's a proper command with correct capitalization, punctuation, and if it makes sense.
        Respond with valid JSON only.
        """
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ]
        
        response = call_openrouter_ai(messages)
        
        if response:
            ai_result = extract_json_from_response(response)
            if ai_result and 'isValid' in ai_result:
                logger.info(f"✅ AI validation successful for: '{sentence}'")
                return ai_result
        
        logger.warning(f"⚠️ AI validation failed, using fallback for: '{sentence}'")
        return None
        
    except Exception as e:
        logger.error(f"❌ AI validation error: {e}")
        return None

def validate_command_locally(sentence: str) -> Dict[str, Any]:
    """Fallback validation logic when AI fails"""
    errors = []
    suggestions = []
    score = 100
    
    # Basic checks
    if not sentence or not sentence.strip():
        return {
            "isValid": False,
            "isCommand": False,
            "hasCorrectCapitalization": False,
            "hasCorrectPunctuation": False,
            "makesSense": False,
            "feedback": "Please write a sentence.",
            "errors": ["empty_sentence"],
            "suggestions": "Write a command telling someone what to do.",
            "score": 0
        }
    
    sentence = sentence.strip()
    
    # Check capitalization
    has_correct_capitalization = sentence[0].isupper() if sentence else False
    if not has_correct_capitalization:
        errors.append("capitalization")
        suggestions.append("Start with a capital letter")
        score -= 25
    
    # Check punctuation
    has_correct_punctuation = sentence.endswith(('.', '!'))
    if not has_correct_punctuation:
        errors.append("punctuation")
        suggestions.append("End with a period (.) or exclamation mark (!)")
        score -= 25
    
    # Check if it's a command (imperative form)
    # Simple heuristic: commands usually start with verbs in base form
    command_starters = [
        'turn', 'put', 'take', 'pick', 'place', 'move', 'open', 'close',
        'wash', 'clean', 'raise', 'lower', 'sit', 'stand', 'walk', 'run',
        'switch', 'press', 'pull', 'push', 'hold', 'grab', 'lift', 'drop',
        'throw', 'catch', 'give', 'bring', 'carry', 'help', 'stop', 'start'
    ]
    
    first_word = sentence.split()[0].lower() if sentence.split() else ""
    is_command = first_word in command_starters or sentence.lower().startswith(('please', 'let\'s', 'help'))
    
    if not is_command:
        errors.append("not_imperative")
        suggestions.append("Use a command word like 'Turn', 'Put', 'Take', etc.")
        score -= 30
    
    # Basic sense check (very simple)
    makes_sense = len(sentence.split()) >= 3 and not bool(re.search(r'(.)\1{3,}', sentence))
    if not makes_sense:
        errors.append("unclear_meaning")
        suggestions.append("Make sure your sentence is clear and complete")
        score -= 20
    
    is_valid = len(errors) == 0
    
    # Generate feedback
    if is_valid:
        feedback = "Great job! Your command is perfect."
    else:
        feedback = f"Good try! Please fix: {', '.join(suggestions)}"
    
    return {
        "isValid": is_valid,
        "isCommand": is_command,
        "hasCorrectCapitalization": has_correct_capitalization,
        "hasCorrectPunctuation": has_correct_punctuation,
        "makesSense": makes_sense,
        "feedback": feedback,
        "errors": errors,
        "suggestions": "; ".join(suggestions) if suggestions else "",
        "score": max(0, score)
    }

@api_view(['POST'])
@permission_classes([AllowAny])
def validate_command(request):
    """
    Main endpoint to validate command sentences
    Uses AI-first approach with local fallback
    """
    try:
        # Extract data from request
        sentence = request.data.get('sentence', '').strip()
        image_context = request.data.get('imageContext', '')
        current_index = request.data.get('currentIndex', 0)
        
        logger.info(f"\n{'='*50}")
        logger.info(f"🔍 COMMAND VALIDATION")
        logger.info(f"Sentence: '{sentence}'")
        logger.info(f"Image Context: '{image_context}'")
        logger.info(f"{'='*50}\n")
        
        if not sentence:
            return Response({
                'isValid': False,
                'feedback': 'Please write a sentence first.',
                'errors': ['empty_sentence'],
                'score': 0
            })
        
        # STEP 1: Try AI validation first
        ai_result = validate_with_ai(sentence, image_context)
        
        if ai_result:
            # AI validation successful
            logger.info(f"✅ Using AI validation result")
            response_data = {
                'isValid': ai_result.get('isValid', False),
                'isCommand': ai_result.get('isCommand', False),
                'hasCorrectCapitalization': ai_result.get('hasCorrectCapitalization', False),
                'hasCorrectPunctuation': ai_result.get('hasCorrectPunctuation', False),
                'makesSense': ai_result.get('makesSense', False),
                'feedback': ai_result.get('feedback', 'Try again.'),
                'errors': ai_result.get('errors', []),
                'suggestions': ai_result.get('suggestions', ''),
                'score': ai_result.get('score', 0),
                'validationMethod': 'ai',
                'sentence': sentence,
                'currentIndex': current_index
            }
        else:
            # STEP 2: AI failed, use local validation
            logger.warning(f"⚠️ AI failed, using local validation")
            local_result = validate_command_locally(sentence)
            
            response_data = {
                'isValid': local_result['isValid'],
                'isCommand': local_result['isCommand'],
                'hasCorrectCapitalization': local_result['hasCorrectCapitalization'],
                'hasCorrectPunctuation': local_result['hasCorrectPunctuation'],
                'makesSense': local_result['makesSense'],
                'feedback': local_result['feedback'],
                'errors': local_result['errors'],
                'suggestions': local_result['suggestions'],
                'score': local_result['score'],
                'validationMethod': 'local_fallback',
                'sentence': sentence,
                'currentIndex': current_index
            }
        
        logger.info(f"📤 Validation result: {response_data['isValid']} (Score: {response_data['score']})")
        return Response(response_data)
        
    except Exception as e:
        logger.error(f"❌ Error in validate_command: {e}", exc_info=True)
        return Response({
            'isValid': False,
            'feedback': 'Sorry, there was an error checking your sentence. Please try again.',
            'errors': ['system_error'],
            'score': 0,
            'validationMethod': 'error_fallback'
        }, status=500)
