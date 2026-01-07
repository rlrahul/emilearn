from django.db import models

class WaveEvent(models.Model):
	timestamp = models.DateTimeField(auto_now_add=True)
	confidence = models.FloatField(null=True, blank=True)
	notes = models.TextField(blank=True)

	def __str__(self):
		return f"Wave at {self.timestamp.isoformat()} (conf={self.confidence})"