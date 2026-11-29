from django.urls import path
from . import consumers

websocket_urlpatterns = [
    path('ws/notifications/', consumers.NotificationConsumer.as_asgi()),
    path('ws/appointments/<int:booking_id>/', consumers.AppointmentLiveConsumer.as_asgi()),
    path('ws/appointments/<int:booking_id>/chat/', consumers.AppointmentChatConsumer.as_asgi()),
]
