from django.urls import path
from . import views

urlpatterns = [
    path('', views.index, name='index'),
    path('save-event/', views.save_event, name='save_event'),
    
    

]
