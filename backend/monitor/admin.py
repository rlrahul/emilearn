from django.contrib import admin
from .models import WaveEvent


@admin.register(WaveEvent)
class WaveEventAdmin(admin.ModelAdmin):
	list_display = ('timestamp', 'confidence')
	readonly_fields = ('timestamp',)