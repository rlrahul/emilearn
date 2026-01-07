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
def NounsPhrasesL6Subskill1(request):
    """
    View for Level 6 Expanded Noun Phrase Exercise
    Validates that user has created an expanded noun phrase with adjectives and a noun
    Based on picture descriptions and expected descriptive words
    """
    try:
        data = json.loads(request.body)
        user_answer = data.get('user_answer', '').strip()
        picture_description = data.get('picture_description', '')
        expected_words = data.get('expected_words', [])
        attempt_number = data.get('attempt_number', 1)
        language_variant = data.get('language_variant', 'british')
        
        if not user_answer:
            return JsonResponse({
                'valid': False,
                'error': 'Please write your expanded noun phrase.'
            })
        
        # Normalize the answer
        normalized_answer = re.sub(r'\s+', ' ', user_answer.lower().strip())
        
        # Check minimum length (should be more than just one word)
        words = user_answer.split()
        if len(words) < 2:
            return JsonResponse({
                'valid': False,
                'error': 'Your phrase needs at least one adjective and a noun. Try adding some descriptive words!'
            })
        
        # Check for spelling mistakes and create highlighting data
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
            
            # Skip very short words and common articles/determiners
            skip_words = ['a', 'an', 'the', 'my', 'our', 'his', 'her', 'its', 'their', 'your']
            
            if clean_word and len(clean_word) > 2 and clean_word not in skip_words and clean_word not in spell:
                # Check if it's not a proper noun or expected word
                if clean_word not in [w.lower() for w in expected_words] and not clean_word.istitle():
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
        
        # Check for required components: adjectives and nouns
        adjective_tags = ['JJ', 'JJR', 'JJS']  # adjectives
        noun_tags = ['NN', 'NNS', 'NNP', 'NNPS']  # nouns
        
        has_adjectives = False
        has_nouns = False
        adjective_words = []
        noun_words = []
        
        for word, pos in pos_tags:
            if pos in adjective_tags:
                has_adjectives = True
                adjective_words.append(word)
            elif pos in noun_tags:
                has_nouns = True
                noun_words.append(word)
        
        # Check if answer contains verbs (should be noun phrase only, not a sentence)
        verb_tags = ['VB', 'VBD', 'VBG', 'VBN', 'VBP', 'VBZ']
        verb_words = []
        
        for word, pos in pos_tags:
            if pos in verb_tags:
                verb_words.append(word)
        
        if verb_words:
            return JsonResponse({
                'valid': False,
                'error': 'Please write a noun phrase, not a full sentence. Remove verbs like: ' + ', '.join(verb_words),
                'errors_list': [{'word': word, 'description': f'"{word}" is a verb - use only adjectives and nouns!'} for word in verb_words],
                'highlighted_words': verb_words
            })
        
        # Check for required noun
        if not has_nouns:
            return JsonResponse({
                'valid': False,
                'error': 'Your phrase needs a noun (person, place, or thing). What is the main thing in the picture?',
                'errors_list': [{'description': 'Add a noun to describe what you see in the picture'}]
            })
        
        # Check for required adjectives
        if not has_adjectives:
            # Also check for color words and descriptive words that might not be tagged as adjectives
            color_words = ['red', 'blue', 'green', 'yellow', 'white', 'black', 'brown', 'orange', 'purple', 'pink', 'gray', 'grey']
            descriptive_words = ['big', 'small', 'large', 'little', 'huge', 'tiny', 'tall', 'short', 'long', 'wide', 'narrow', 
                                'hot', 'cold', 'warm', 'cool', 'wet', 'dry', 'soft', 'hard', 'smooth', 'rough',
                                'happy', 'sad', 'angry', 'excited', 'calm', 'bright', 'dark', 'light', 'heavy',
                                'fast', 'slow', 'old', 'new', 'young', 'fresh', 'clean', 'dirty', 'beautiful', 'pretty']
            
            found_descriptive = any(word.lower() in color_words + descriptive_words for word in words)
            
            if not found_descriptive:
                return JsonResponse({
                    'valid': False,
                    'error': 'Add some adjectives to describe the picture! Think about colors, sizes, or how things look.',
                    'errors_list': [{'description': 'Add adjectives like colors (red, blue), sizes (big, small), or descriptions (happy, cold)'}]
                })
        
        # Check if the answer relates to the picture description
        # Extract key nouns from picture description for validation
        picture_blob = TextBlob(picture_description.lower())
        picture_nouns = [word for word, pos in picture_blob.tags if pos in noun_tags]
        
        # Check if at least one key noun from the picture appears in the answer
        answer_contains_picture_element = False
        for picture_noun in picture_nouns:
            if picture_noun in normalized_answer:
                answer_contains_picture_element = True
                break
        
        # Also check for related/synonymous words
        if not answer_contains_picture_element:
            # Check for common synonyms or related words
            if 'bear' in picture_description.lower() and any(word in normalized_answer for word in ['bear', 'animal']):
                answer_contains_picture_element = True
            elif 'child' in picture_description.lower() and any(word in normalized_answer for word in ['child', 'kid', 'boy', 'girl']):
                answer_contains_picture_element = True
            elif 'bicycle' in picture_description.lower() and any(word in normalized_answer for word in ['bicycle', 'bike', 'cycle']):
                answer_contains_picture_element = True
            elif 'sandwich' in picture_description.lower() and any(word in normalized_answer for word in ['sandwich', 'food']):
                answer_contains_picture_element = True
        
        if not answer_contains_picture_element:
            return JsonResponse({
                'valid': False,
                'error': 'Make sure your phrase describes what you see in the picture!',
                'errors_list': [{'description': 'Your phrase should describe the main thing shown in the picture'}]
            })
        
        # Check for appropriate length (not too short, not too long)
        if len(words) > 8:
            return JsonResponse({
                'valid': False,
                'error': 'Keep your noun phrase shorter and simpler. Use 2-6 words.',
                'errors_list': [{'description': 'Noun phrases should be concise - try using fewer words'}]
            })
        
        # Success case - provide positive feedback
        success_messages = [
            "Excellent expanded noun phrase! Well done! 🌟",
            "Perfect! You used great descriptive words! ⭐",
            "Wonderful noun phrase! You described it beautifully! 🎉",
            "Great job! Your adjectives make the picture come alive! 🌈"
        ]
        
        # Choose message based on attempt number
        message = success_messages[min(attempt_number - 1, len(success_messages) - 1)]
        
        return JsonResponse({
            'valid': True,
            'message': message,
            'adjectives_found': adjective_words,
            'nouns_found': noun_words
        })
        
    except json.JSONDecodeError:
        return JsonResponse({
            'valid': False,
            'error': 'Invalid request format.'
        })
    except Exception as e:
        print(f"Error in NounsPhrasesL6Subskill1: {e}")
        return JsonResponse({
            'valid': False,
            'error': 'An error occurred while checking your answer.'
        })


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
# path('NounsPhrasesL6Subskill1/', NounsPhrasesL6Subskill1, name='noun_phrases_l6_subskill1'),
# path('NounsPhrasesL7Subskill1/', NounsPhrasesL7Subskill1, name='noun_phrases_l7_subskill1'),
# path('api4/validate-noun/', validate_noun_api4, name='validate_noun_api4'),