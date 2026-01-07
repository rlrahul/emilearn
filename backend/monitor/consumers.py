import json
from channels.generic.websocket import AsyncWebsocketConsumer
from .models import WaveEvent
from django.utils import timezone
from asgiref.sync import sync_to_async # <-- Import moved to top


class WaveConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        await self.accept()

    async def disconnect(self, close_code):
        pass

    # --- Re-usable Database Function ---
    # Moved @sync_to_async helper outside the 'receive' method
    # so it's defined once.
    @sync_to_async
    def save_event_to_db(self, event_type, confidence, notes):
        """
        Saves an event to the WaveEvent model.
        We use the 'notes' field to differentiate event types.
        """
        # We can make the notes more descriptive
        full_notes = f"{event_type}: {notes}".strip()
        
        e = WaveEvent.objects.create(
            confidence=confidence, 
            notes=full_notes
        )
        return e.id

    async def receive(self, text_data=None, bytes_data=None):
        if text_data is None:
            return
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            return

        data_type = data.get('type')
        event_id = None
        ack_type = None
        
        # --- Logic for Wave Detection ---
        if data_type == 'wave_detected':
            confidence = data.get('confidence')
            notes = data.get('notes', '') # e.g., ""
            
            # Save to DB
            event_id = await self.save_event_to_db(
                event_type="Wave Detected", 
                confidence=confidence, 
                notes=notes
            )
            ack_type = 'wave_ack'

        # --- NEW: Logic for Face Absence ---
        elif data_type == 'face_absent':
            confidence = None # No confidence value for this event
            notes = data.get('notes', '') # e.g., "No face for 3000ms"
            
            # Save to DB
            event_id = await self.save_event_to_db(
                event_type="Face Absent", 
                confidence=confidence, 
                notes=notes
            )
            ack_type = 'face_absent_ack'
        
        # --- Send Acknowledgement ---
        # If we handled an event, send its specific ack back
        if event_id and ack_type:
            await self.send(json.dumps({
                'type': ack_type,
                'event_id': event_id,
                'timestamp': timezone.now().isoformat(),
            }))

