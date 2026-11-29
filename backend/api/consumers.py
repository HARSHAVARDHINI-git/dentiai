import json
from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from .models import ClinicBooking, AppointmentMessage, RealtimeNotification, DoctorProfile

User = get_user_model()


@database_sync_to_async
def user_can_access_booking(user_id, booking_id, role, is_staff=False, is_superuser=False):
    """Only the patient, assigned doctor, or an administrator may enter a booking room."""
    try:
        booking = ClinicBooking.objects.select_related('doctor__user', 'patient').get(id=booking_id)
    except ClinicBooking.DoesNotExist:
        return False
    if is_staff or is_superuser or role == 'admin':
        return True
    if booking.patient_id == user_id:
        return True
    return bool(booking.doctor_id and booking.doctor and booking.doctor.user_id == user_id)


class NotificationConsumer(AsyncWebsocketConsumer):
    """
    Personal notification and live dashboard channel for each authenticated user.
    Also subscribes doctors to their clinic/doctor group, and admins to platform monitor.
    """
    async def connect(self):
        self.user = self.scope.get("user")
        self.groups_joined = []

        if self.user and self.user.is_authenticated:
            # 1. Personal user group
            user_group = f"user_{self.user.id}"
            await self.channel_layer.group_add(user_group, self.channel_name)
            self.groups_joined.append(user_group)

            # 2. If Doctor, join doctor group
            if self.user.role == 'doctor':
                doctor_id = await self.get_doctor_id(self.user)
                if doctor_id:
                    doctor_group = f"doctor_{doctor_id}"
                    await self.channel_layer.group_add(doctor_group, self.channel_name)
                    self.groups_joined.append(doctor_group)

            # 3. If Admin, join global admin monitoring group
            if self.user.role == 'admin' or self.user.is_staff or self.user.is_superuser:
                admin_group = "admin_monitoring"
                await self.channel_layer.group_add(admin_group, self.channel_name)
                self.groups_joined.append(admin_group)

            # 4. Public platform updates group
            public_group = "public_appointments"
            await self.channel_layer.group_add(public_group, self.channel_name)
            self.groups_joined.append(public_group)

            await self.accept()
            # Send initial connection confirmation
            await self.send(text_data=json.dumps({
                "type": "connection_established",
                "message": "Connected to DentiAI Real-Time Notification Stream",
                "user_id": self.user.id,
                "role": self.user.role
            }))
        else:
            # Allow anonymous/guest users to receive public clinic slot changes
            guest_group = "public_appointments"
            await self.channel_layer.group_add(guest_group, self.channel_name)
            self.groups_joined.append(guest_group)
            await self.accept()
            await self.send(text_data=json.dumps({
                "type": "connection_established",
                "message": "Connected to DentiAI Public Stream (Guest/Public)",
                "guest": True
            }))

    async def disconnect(self, close_code):
        for group in self.groups_joined:
            await self.channel_layer.group_discard(group, self.channel_name)

    async def receive(self, text_data):
        try:
            data = json.loads(text_data)
            action = data.get("action")

            if action == "ping":
                await self.send(text_data=json.dumps({"type": "pong"}))
        except Exception:
            pass

    # Group message handlers
    async def notification_message(self, event):
        """Dispatches an instant alert toast/notification."""
        await self.send(text_data=json.dumps({
            "type": "notification",
            "title": event.get("title", "New Notification"),
            "message": event.get("message", ""),
            "notification_type": event.get("notification_type", "general"),
            "link": event.get("link", ""),
            "data": event.get("data", {}),
            "created_at": event.get("created_at")
        }))

    async def dashboard_update(self, event):
        """Pushes state updates (new booking, status changed, slot locked)."""
        await self.send(text_data=json.dumps({
            "type": "dashboard_update",
            "event_type": event.get("event_type"),
            "data": event.get("data", {})
        }))

    async def slot_update(self, event):
        """Live slot lock broadcast so patients instantly see when a slot is taken."""
        await self.send(text_data=json.dumps({
            "type": "slot_update",
            "clinic_id": event.get("clinic_id"),
            "doctor_id": event.get("doctor_id"),
            "date": event.get("date"),
            "slot": event.get("slot"),
            "is_available": event.get("is_available")
        }))

    @database_sync_to_async
    def get_doctor_id(self, user):
        try:
            return user.doctor_profile.id
        except Exception:
            return None


class AppointmentLiveConsumer(AsyncWebsocketConsumer):
    """
    Dedicated room for live appointment tracking, slot locking, and telehealth state.
    """
    async def connect(self):
        self.booking_id = self.scope['url_route']['kwargs'].get('booking_id')
        self.room_group = f"appointment_{self.booking_id}"
        self.user = self.scope.get('user')
        if not self.user or not self.user.is_authenticated:
            await self.close(code=4401)
            return
        allowed = await user_can_access_booking(
            self.user.id, self.booking_id, getattr(self.user, 'role', ''),
            self.user.is_staff, self.user.is_superuser
        )
        if not allowed:
            await self.close(code=4403)
            return
        await self.channel_layer.group_add(self.room_group, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group, self.channel_name)

    async def receive(self, text_data):
        if not self.user or not self.user.is_authenticated:
            await self.close(code=4401)
            return
        allowed = await user_can_access_booking(
            self.user.id, self.booking_id, getattr(self.user, 'role', ''),
            self.user.is_staff, self.user.is_superuser
        )
        if not allowed:
            await self.close(code=4403)
            return
        try:
            data = json.loads(text_data)
        except (TypeError, ValueError):
            return
        event_type = data.get("type", "status_change")
        if event_type not in {"status_change", "appointment_update", "call_state"}:
            return
        # Only server-validated participants can publish to this private room.
        await self.channel_layer.group_send(
            self.room_group,
            {"type": "appointment_event", "payload": {"type": event_type, "booking_id": self.booking_id, "data": data.get("data", {})}}
        )

    async def appointment_event(self, event):
        await self.send(text_data=json.dumps(event["payload"]))


class AppointmentChatConsumer(AsyncWebsocketConsumer):
    """
    Bidirectional doctor-patient consultation chat room per appointment.
    """
    async def connect(self):
        self.booking_id = self.scope['url_route']['kwargs'].get('booking_id')
        self.room_group = f"appointment_chat_{self.booking_id}"
        self.user = self.scope.get("user")
        if not self.user or not self.user.is_authenticated:
            await self.close(code=4401)
            return
        allowed = await user_can_access_booking(
            self.user.id, self.booking_id, getattr(self.user, 'role', ''),
            self.user.is_staff, self.user.is_superuser
        )
        if not allowed:
            await self.close(code=4403)
            return
        await self.channel_layer.group_add(self.room_group, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        await self.channel_layer.group_discard(self.room_group, self.channel_name)

    async def receive(self, text_data):
        if not self.user or not self.user.is_authenticated:
            await self.close(code=4401)
            return
        allowed = await user_can_access_booking(
            self.user.id, self.booking_id, getattr(self.user, 'role', ''),
            self.user.is_staff, self.user.is_superuser
        )
        if not allowed:
            await self.close(code=4403)
            return
        try:
            data = json.loads(text_data)
        except (TypeError, ValueError):
            return
        message_text = str(data.get("message", "")).strip()
        if not message_text or len(message_text) > 4000:
            return

        sender_id = self.user.id
        sender_name = self.user.get_full_name() or self.user.email
        sender_role = getattr(self.user, 'role', 'patient')
        saved_msg = await self.save_message(self.booking_id, sender_id, message_text)
        if not saved_msg:
            await self.close(code=4403)
            return

        await self.channel_layer.group_send(
            self.room_group,
            {
                "type": "chat_message",
                "id": saved_msg.get("id"),
                "booking_id": self.booking_id,
                "sender_id": sender_id,
                "sender_name": sender_name,
                "sender_role": sender_role,
                "message": message_text,
                "created_at": saved_msg.get("created_at")
            }
        )

    async def chat_message(self, event):
        await self.send(text_data=json.dumps(event))

    @database_sync_to_async
    def save_message(self, booking_id, sender_id, message_text):
        try:
            booking = ClinicBooking.objects.get(id=booking_id)
            sender = User.objects.filter(id=sender_id, is_active=True).first()
            if not sender:
                return None
            if not (
                booking.patient_id == sender.id
                or (booking.doctor_id and booking.doctor and booking.doctor.user_id == sender.id)
                or sender.role == 'admin' or sender.is_staff or sender.is_superuser
            ):
                return None

            # Determine receiver
            if sender and sender.role == 'doctor':
                receiver = booking.patient or (booking.clinic.owner if booking.clinic else None)
            else:
                receiver = booking.doctor.user if (booking.doctor and booking.doctor.user) else None

            # Fallback if receiver is None
            if not receiver:
                return None

            msg = AppointmentMessage.objects.create(
                booking=booking,
                sender=sender,
                receiver=receiver,
                message=message_text
            )
            return {
                "id": msg.id,
                "created_at": msg.created_at.strftime("%I:%M %p")
            }
        except Exception:
            return None
