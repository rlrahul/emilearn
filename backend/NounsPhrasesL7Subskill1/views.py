from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
import re
import nltk
from textblob import TextBlob
from spellchecker import SpellChecker

# Download required NLTK data (run once)
try:
    nltk.data.find('tokenizers/punkt')
    nltk.data.find('taggers/averaged_perceptron_tagger')
    nltk.data.find('corpora/wordnet')
except LookupError:
    nltk.download('punkt')
    nltk.download('averaged_perceptron_tagger')
    nltk.download('wordnet')

spell = SpellChecker()

@csrf_exempt
@require_http_methods(["POST"])
def NounsPhrasesL7Subskill1(request):
    """
    View for Level 7 Noun Phrase Building Exercise
    Validates that user has created a better noun phrase by adding adjectives
    """
    try:
        data = json.loads(request.body)
        user_answer = data.get('user_answer', '').strip()
        target_word = data.get('target_word', '').strip().lower()
        attempt_number = data.get('attempt_number', 1)
        
        if not user_answer:
            return JsonResponse({
                'valid': False,
                'error': 'Please write your improved noun phrase.'
            })
        
        # Normalize the answer (remove extra spaces, convert to lowercase for analysis)
        normalized_answer = re.sub(r'\s+', ' ', user_answer.lower().strip())
        
        # Check if it's just the original word
        if normalized_answer == target_word or normalized_answer == f"a {target_word}" or normalized_answer == f"an {target_word}":
            return JsonResponse({
                'valid': False,
                'error': 'You need to add adjectives or extra details to make the noun phrase better!'
            })
        
        # Check if the target noun is present in the answer
        if target_word not in normalized_answer:
            return JsonResponse({
                'valid': False,
                'error': f'Your phrase should include the word "{target_word}".'
            })
        
        # Check for spelling mistakes and create highlighting data
        words = user_answer.split()
        misspelled_words = []
        spelling_errors = []
        word_highlights = []
        
        # Create word-level highlighting data
        current_position = 0
        for i, word in enumerate(words):
            word_start = user_answer.find(word, current_position)
            word_end = word_start + len(word)
            
            # Clean word of punctuation for spell check
            clean_word = re.sub(r'[^\w\s]', '', word.lower())
            is_misspelled = False
            
            if clean_word and clean_word not in spell:
                # Check if it's a common word that might not be in spell checker
                if len(clean_word) > 2 and not clean_word.isdigit():
                    is_misspelled = True
                    misspelled_words.append(word)
                    suggestions = list(spell.candidates(clean_word))[:3]
                    spelling_errors.append({
                        'word': word,
                        'position': i,
                        'start': word_start,
                        'end': word_end,
                        'description': f'"{word}" might be misspelled. Did you mean: {", ".join(suggestions) if suggestions else "check spelling"}?'
                    })
            
            # Add highlighting information for each word
            word_highlights.append({
                'word': word,
                'start': word_start,
                'end': word_end,
                'highlight': 'spelling-error' if is_misspelled else 'normal',
                'error_type': 'spelling' if is_misspelled else None
            })
            
            current_position = word_end
        
        if spelling_errors:
            return JsonResponse({
                'valid': False,
                'error': 'Please check your spelling.',
                'errors_list': spelling_errors,
                'highlighted_words': misspelled_words,
                'word_highlights': word_highlights
            })
        
        # Use TextBlob for part-of-speech tagging
        blob = TextBlob(user_answer)
        pos_tags = blob.tags
        
        # Check for adjectives or descriptive words
        has_adjectives = False
        descriptive_words = ['JJ', 'JJR', 'JJS', 'RB', 'RBR', 'RBS']  # adjectives and adverbs
        
        for word, pos in pos_tags:
            if pos in descriptive_words:
                has_adjectives = True
                break
        
        # Also check for descriptive phrases (prepositional phrases, compound descriptions)
        has_descriptive_phrase = len(words) > 2 and ('with' in normalized_answer or 'of' in normalized_answer)
        
        # Check if answer contains verbs (should be noun phrase only)
        verb_tags = ['VB', 'VBD', 'VBG', 'VBN', 'VBP', 'VBZ']
        verb_words = []
        word_highlights_verbs = []
        
        # Create highlighting data for verbs
        current_position = 0
        for i, word in enumerate(words):
            word_start = user_answer.find(word, current_position)
            word_end = word_start + len(word)
            
            # Check if this word is a verb
            word_pos = None
            for w, pos in pos_tags:
                if w.lower() == word.lower():
                    word_pos = pos
                    break
            
            is_verb = word_pos in verb_tags if word_pos else False
            if is_verb:
                verb_words.append(word)
            
            word_highlights_verbs.append({
                'word': word,
                'start': word_start,
                'end': word_end,
                'highlight': 'verb-error' if is_verb else 'normal',
                'error_type': 'verb' if is_verb else None
            })
            
            current_position = word_end
        
        if verb_words:
            return JsonResponse({
                'valid': False,
                'error': 'Please use only noun phrases - no verbs or full sentences!',
                'errors_list': [{'word': word, 'description': f'"{word}" is a verb - remove it!'} for word in verb_words],
                'highlighted_words': verb_words,
                'word_highlights': word_highlights_verbs
            })
        
        # Check if the phrase is substantially improved
        if not has_adjectives and not has_descriptive_phrase:
            # Highlight words that could be improved
            improvement_highlights = []
            current_position = 0
            for i, word in enumerate(words):
                word_start = user_answer.find(word, current_position)
                word_end = word_start + len(word)
                
                # Highlight the main noun and suggest adding adjectives
                is_main_noun = word.lower() == target_word
                
                improvement_highlights.append({
                    'word': word,
                    'start': word_start,
                    'end': word_end,
                    'highlight': 'improvement-needed' if is_main_noun else 'normal',
                    'error_type': 'needs-adjectives' if is_main_noun else None
                })
                
                current_position = word_end
            
            return JsonResponse({
                'valid': False,
                'error': 'Add some adjectives or descriptive words to make your noun phrase more interesting!',
                'errors_list': [{'description': f'Add adjectives before "{target_word}" to describe it better'}],
                'word_highlights': improvement_highlights
            })
        
        # Success case
        return JsonResponse({
            'valid': True,
            'message': 'Excellent! You made the noun phrase much more descriptive!'
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'valid': False,
            'error': 'Invalid request format.'
        })
    except Exception as e:
        print(f"Error in noun_phrases_l7_subskill1: {e}")
        return JsonResponse({
            'valid': False,
            'error': 'An error occurred while checking your answer.'
        })


@csrf_exempt
@require_http_methods(["POST"])
def validate_noun_api4(request):
    """
    View for Noun4 - Sentence completion with person/place/thing validation
    """
    try:
        data = json.loads(request.body)
        answer = data.get('answer', '').strip()
        expected_type = data.get('expected_type', 'common noun')
        sentence = data.get('sentence', '')
        
        if not answer:
            return JsonResponse({
                'valid': False,
                'error': 'Please enter a word.'
            })
        
        # Basic validation - only letters and spaces
        if not re.match(r'^[a-zA-Z\s]+$', answer):
            return JsonResponse({
                'valid': False,
                'error': 'Please use only letters.'
            })
        
        # Spell checking with highlighting
        words = answer.lower().split()
        misspelled_words = []
        word_highlights = []
        
        # Create word-level highlighting for spelling errors
        original_words = answer.split()  # Keep original case for display
        current_position = 0
        
        for i, (original_word, word) in enumerate(zip(original_words, words)):
            word_start = answer.find(original_word, current_position)
            word_end = word_start + len(original_word)
            
            is_misspelled = word not in spell and len(word) > 2
            if is_misspelled:
                misspelled_words.append(original_word)
            
            word_highlights.append({
                'word': original_word,
                'start': word_start,
                'end': word_end,
                'highlight': 'spelling-error' if is_misspelled else 'normal',
                'error_type': 'spelling' if is_misspelled else None
            })
            
            current_position = word_end
        
        if misspelled_words:
            return JsonResponse({
                'valid': False,
                'error': f'Please check spelling: {", ".join(misspelled_words)}',
                'highlighted_words': misspelled_words,
                'word_highlights': word_highlights
            })
        
        # Use TextBlob for part-of-speech analysis
        blob = TextBlob(answer)
        pos_tags = blob.tags
        
        # Check if it's a noun with highlighting
        noun_tags = ['NN', 'NNS', 'NNP', 'NNPS']
        has_noun = any(pos in noun_tags for _, pos in pos_tags)
        
        if not has_noun:
            # Highlight non-noun words
            non_noun_highlights = []
            original_words = answer.split()
            current_position = 0
            
            for i, word in enumerate(original_words):
                word_start = answer.find(word, current_position)
                word_end = word_start + len(word)
                
                # Check if this word is a noun
                word_pos = None
                for w, pos in pos_tags:
                    if w.lower() == word.lower():
                        word_pos = pos
                        break
                
                is_noun = word_pos in noun_tags if word_pos else False
                
                non_noun_highlights.append({
                    'word': word,
                    'start': word_start,
                    'end': word_end,
                    'highlight': 'non-noun-error' if not is_noun else 'normal',
                    'error_type': 'not-noun' if not is_noun else None
                })
                
                current_position = word_end
            
            return JsonResponse({
                'valid': False,
                'error': 'Please enter a noun (person, place, or thing).',
                'word_highlights': non_noun_highlights
            })
        
        # Additional context-based validation
        # This is a simplified check - in a real application, you might want more sophisticated validation
        answer_lower = answer.lower()
        
        # Check if the word makes sense in context
        # For now, we'll accept any valid noun since the frontend specifies the expected type
        
        # Simple semantic validation based on common knowledge
        person_words = ['teacher', 'student', 'doctor', 'nurse', 'driver', 'chef', 'artist', 'writer', 'singer', 'runner', 'player', 'child', 'parent', 'friend']
        place_words = ['school', 'hospital', 'park', 'library', 'store', 'restaurant', 'zoo', 'museum', 'lake', 'beach', 'mountain', 'city', 'country', 'home']
        thing_words = ['book', 'car', 'phone', 'computer', 'table', 'chair', 'cake', 'ball', 'toy', 'dress', 'hat', 'bag', 'pencil', 'paper']
        
        # Extract the expected category from sentence context if possible
        if 'teacher' in sentence.lower() or 'doctor' in sentence.lower():
            category = 'person'
        elif 'zoo' in sentence.lower() or 'lake' in sentence.lower():
            category = 'place'
        elif 'cake' in sentence.lower() or 'homework' in sentence.lower() or 'bag' in sentence.lower():
            category = 'thing'
        else:
            # Accept any valid noun if we can't determine category
            category = None
        
        # For this implementation, we'll be more lenient and accept most nouns
        # The frontend will handle the specific validation based on the expected type
        
        return JsonResponse({
            'valid': True,
            'message': 'Correct!',
            'word_type': 'noun',
            'category': category
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'valid': False,
            'error': 'Invalid request format.'
        })
    except Exception as e:
        print(f"Error in validate_noun_api4: {e}")
        return JsonResponse({
            'valid': False,
            'error': 'Connection error. Please try again.'
        })


# Additional helper function for more sophisticated validation
def categorize_noun(word):
    """
    Helper function to categorize nouns as person, place, or thing
    This is a simplified version - in production you might use a more sophisticated approach
    """
    word = word.lower()
    
    # Common person words
    person_indicators = [
        'teacher', 'student', 'doctor', 'nurse', 'chef', 'artist', 'writer', 
        'singer', 'runner', 'player', 'driver', 'worker', 'child', 'parent',
        'friend', 'neighbor', 'customer', 'visitor', 'guest', 'host'
    ]
    
    # Common place words
    place_indicators = [
        'school', 'hospital', 'park', 'library', 'store', 'restaurant', 
        'zoo', 'museum', 'lake', 'beach', 'mountain', 'city', 'country',
        'home', 'house', 'building', 'office', 'classroom', 'kitchen'
    ]
    
    # Everything else is generally a thing
    if word in person_indicators:
        return 'person'
    elif word in place_indicators:
        return 'place'
    else:
        return 'thing'


# URL patterns would be:
# path('NounsPhrasesL7Subskill1/', noun_phrases_l7_subskill1, name='noun_phrases_l7_subskill1'),
# path('api4/validate-noun/', validate_noun_api4, name='validate_noun_api4'),