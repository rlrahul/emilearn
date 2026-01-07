from django.shortcuts import render
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
import json
from .models import WaveEvent

def index(request):
	return render(request, 'monitor/index.html')

@csrf_exempt
@require_http_methods(["POST"])
def save_event(request):
	"""
	Handle wave detection and face absence events via HTTP POST
	"""
	try:
		data = json.loads(request.body)
		event_type = data.get('type')
		
		if event_type == 'wave_detected':
			confidence = data.get('confidence')
			notes = data.get('notes', '')
			full_notes = f"Wave Detected: {notes}".strip()
			
			event = WaveEvent.objects.create(
				confidence=confidence,
				notes=full_notes
			)
			
			return JsonResponse({
				'status': 'success',
				'event_id': event.id,
				'event_type': 'wave_detected',
				'message': 'Wave event saved'
			})
		
		elif event_type == 'face_absent':
			notes = data.get('notes', '')
			full_notes = f"Face Absent: {notes}".strip()
			
			event = WaveEvent.objects.create(
				confidence=None,
				notes=full_notes
			)
			
			return JsonResponse({
				'status': 'success',
				'event_id': event.id,
				'event_type': 'face_absent',
				'message': 'Face absent event saved'
			})
		
		else:
			return JsonResponse({
				'status': 'error',
				'message': 'Invalid event type'
			}, status=400)
	
	except Exception as e:
		return JsonResponse({
			'status': 'error',
			'message': str(e)
		}, status=500)

