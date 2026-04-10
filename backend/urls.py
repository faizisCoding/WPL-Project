from django.urls import path
from . import views

urlpatterns = [
    path('login/', views.login_view),
    path('events/', views.get_user_events),
    path('create-event/', views.create_event),
    path('delete-event/<int:event_id>/', views.delete_event),
    path('edit-event/<int:event_id>/', views.edit_event),
]