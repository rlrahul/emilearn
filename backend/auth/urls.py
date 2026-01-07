from django.contrib import admin
from django.urls import path, include
from django.conf.urls.static import static
from django.conf import settings



urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include('users.urls')), 
    path('api/', include('quiz_app.urls')),
    path('api2/', include('speech_evaluator.urls')),
    path('api3/', include('check.urls')),
    path('api4/',include('noun.urls')),
    path('api5/', include('propernoun.urls')),
    path('api12/', include('proper.urls')),
    path('api1/', include('api.urls')),
    path('openi/', include('statements.urls')),
    path('homophone/', include('homophone.urls')),
    path('noun/', include('noun.urls')),
    path('adverb/', include('adverb.urls')),
    path('noun9/', include('noun9.urls')),
    path('noun5/', include('noun5.urls')),
    
    path('adjectivewr/', include('adjectivewr.urls')),
    path('adjectives/', include('adjectives.urls')),
   
    
    # Additional API endpoints
    path('api1/', include('api.urls')),
    path('api/', include('users.urls')),  # User-related endpoints
    path('api4/', include('Adje.urls')),  # Adje-related endpoints
        path('api5/', include('Adverbs.urls')),  # Adverbs-related endpoints
    path('api6/', include('Articles.urls')),  # Articles-related endpoints
    path('api7/', include('AbstractNoun.urls')),  # AbstractNoun-related 
    path('api8/', include('noun.urls')),  # Articles-related endpoints
    path('api9/', include('CollectiveNoun.urls')),  # CollectiveNoun-related endpoints
    path('api10/', include('propernoun.urls')), # ProperNoun-related endpoints
    path('api11/', include('Exclamation.urls')), 
    path('monitor/', include('monitor.urls')),
    path('api13/', include('Command.urls')),
# ✅ Add this
 # Exclamation-related endpoints
]
urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
