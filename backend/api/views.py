import os
import uuid
from datetime import date, datetime, timedelta
from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer
from django.utils import timezone
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.authtoken.models import Token
from django.contrib.auth import authenticate
from django.db.models import Avg, Count, Q
from django.shortcuts import get_object_or_404

from .models import (
    User, ChatSession, ChatMessage, Lesson, UserLessonProgress,
    Quiz, QuizQuestion, QuizAttempt, Feedback, OralCareReminder,
    DailyRoutineLog, AppointmentPreparation, SavedResource,
    ClinicMetadata, ClinicBooking, DentalGlossaryItem,
    DoctorProfile, DoctorAvailabilitySlot, DentalRecord,
    ClinicalNote, Prescription, AppointmentMessage, RealtimeNotification
)
from .serializers import (
    UserSerializer, UserRegisterSerializer, ChatSessionSerializer,
    ChatMessageSerializer, LessonListSerializer, LessonDetailSerializer,
    QuizDetailSerializer, QuizAttemptSerializer, FeedbackSerializer,
    OralCareReminderSerializer, DailyRoutineLogSerializer,
    AppointmentPreparationSerializer, SavedResourceSerializer,
    ClinicMetadataSerializer, ClinicBookingSerializer, DentalGlossaryItemSerializer,
    DoctorRegisterSerializer, DoctorProfileSerializer, DoctorAvailabilitySlotSerializer,
    DentalRecordSerializer, ClinicalNoteSerializer, PrescriptionSerializer,
    AppointmentMessageSerializer, RealtimeNotificationSerializer
)
from .permissions import (
    IsAdminRole, IsDoctorRole, IsVerifiedDoctor,
    IsOwnerOrAdmin, IsOwnerOrDoctorOrAdmin
)
from .ollama_service import generate_chat_response, OllamaServiceError, get_ai_service_status
from .mongodb import (
    get_mongodb, init_mongodb_indexes, sync_user_to_mongo,
    sync_doctor_to_mongo, sync_clinic_to_mongo, sync_slot_to_mongo,
    sync_booking_to_mongo, sync_dental_record_to_mongo,
    sync_clinical_note_to_mongo, sync_prescription_to_mongo,
    sync_reminder_to_mongo, sync_notification_to_mongo,
    validate_and_reserve_mongo_slot, query_patient_appointments,
    query_doctor_appointments, query_patient_prescriptions,
    query_patient_dental_record, get_mongodb_stats, ping_mongodb
)


# ========================================================
# REAL-TIME WEBSOCKET BROADCAST & NOTIFICATION HELPERS
# ========================================================

def broadcast_realtime_event(group_name, message_type, data):
    """
    Sends a realtime WebSocket event to a Channels group if channel layer is configured.
    """
    try:
        channel_layer = get_channel_layer()
        if channel_layer:
            async_to_sync(channel_layer.group_send)(
                group_name,
                {
                    'type': message_type,
                    **data
                }
            )
    except Exception as e:
        print(f"[WebSocket Broadcast Notice] Unable to deliver on {group_name}: {e}")


NOTIFICATION_TEMPLATES = {
    'new_booking': {
        'en': ("New Patient Booking", "New consultation booked by {patient_name} for {date} at {time}."),
        'ta': ("புதிய நோயாளி முன்பதிவு", "{patient_name} என்பவரால் {date} அன்று {time} மணிக்கு புதிய ஆலோசனை முன்பதிவு செய்யப்பட்டுள்ளது."),
        'hi': ("नया रोगी अपॉइंटमेंट", "{patient_name} द्वारा {date} को {time} बजे के लिए नया परामर्श बुक किया गया है।"),
    },
    'appointment_requested': {
        'en': ("Appointment Requested", "Your appointment request for {date} at {time} has been submitted."),
        'ta': ("சந்திப்பு கோரப்பட்டது", "{date} அன்று {time} மணிக்கான உங்கள் சந்திப்பு கோரிக்கை சமர்ப்பிக்கப்பட்டது."),
        'hi': ("अपॉइंटमेंट अनुरोध भेजा गया", "{date} को {time} बजे के लिए आपका अपॉइंटमेंट अनुरोध सबमिट कर दिया गया है।"),
    },
    'appointment_confirmed': {
        'en': ("Appointment Confirmed", "Your dental appointment with {doctor_name} for {date} at {time} has been confirmed."),
        'ta': ("சந்திப்பு உறுதிப்படுத்தப்பட்டது", "{doctor_name} உடனான உங்கள் பல் மருத்துவ சந்திப்பு {date} அன்று {time} மணிக்கு உறுதிப்படுத்தப்பட்டது."),
        'hi': ("अपॉइंटमेंट की पुष्टि हो गई", "{doctor_name} के साथ {date} को {time} बजे आपकी दंत अपॉइंटमेंट की पुष्टि हो गई है।"),
    },
    'appointment_declined': {
        'en': ("Appointment Declined", "Your appointment request with {doctor_name} could not be accepted: {reason}"),
        'ta': ("சந்திப்பு நிராகரிக்கப்பட்டது", "{doctor_name} உடனான உங்கள் சந்திப்பு கோரிக்கையை ஏற்க முடியவில்லை: {reason}"),
        'hi': ("अपॉइंटमेंट अस्वीकृत", "{doctor_name} के साथ आपका अपॉइंटमेंट अनुरोध स्वीकार नहीं किया जा सका: {reason}"),
    },
    'appointment_cancelled_doctor': {
        'en': ("Appointment Cancelled", "Your appointment with {doctor_name} has been cancelled: {reason}"),
        'ta': ("சந்திப்பு ரத்து செய்யப்பட்டது", "{doctor_name} உடனான உங்கள் சந்திப்பு ரத்து செய்யப்பட்டது: {reason}"),
        'hi': ("अपॉइंटमेंट रद्द", "{doctor_name} के साथ आपकी अपॉइंटमेंट रद्द कर दी गई है: {reason}"),
    },
    'appointment_rescheduled': {
        'en': ("Appointment Rescheduled", "Your appointment with {doctor_name} has been rescheduled to {date} at {time}."),
        'ta': ("சந்திப்பு மறுதிட்டமிடப்பட்டது", "{doctor_name} உடனான உங்கள் சந்திப்பு {date} அன்று {time} மணிக்கு மாற்றப்பட்டுள்ளது."),
        'hi': ("अपॉइंटमेंट पुनर्निर्धारित", "{doctor_name} के साथ आपकी अपॉइंटमेंट {date} को {time} बजे पुनर्निर्धारित की गई है।"),
    },
    'consultation_completed': {
        'en': ("Consultation Completed", "Your consultation with {doctor_name} is complete. Your clinical notes and e-prescription are now available in your patient dashboard."),
        'ta': ("ஆலோசனை முடிந்தது", "{doctor_name} உடனான உங்கள் ஆலோசனை முடிந்தது. உங்கள் மருத்துவ குறிப்புகள் மற்றும் மின்-மருந்துச்சீட்டு நோயாளி டாஷ்போர்டில் உள்ளன."),
        'hi': ("परामर्श पूर्ण हुआ", "{doctor_name} के साथ आपका परामर्श पूरा हो गया है। आपके क्लिनिकल नोट्स और ई-पर्ची अब रोगी डैशबोर्ड में उपलब्ध हैं।"),
    },
    'prescription_issued': {
        'en': ("Prescription Issued", "{doctor_name} has generated an official e-prescription ({rx_number}) for your visit."),
        'ta': ("மருந்துச்சீட்டு வழங்கப்பட்டது", "{doctor_name} உங்கள் வருகைக்காக அதிகாரப்பூர்வ மின்-மருந்துச்சீட்டை ({rx_number}) உருவாக்கியுள்ளார்."),
        'hi': ("ई-पर्ची जारी की गई", "{doctor_name} ने आपकी विजिट के लिए आधिकारिक ई-पर्ची ({rx_number}) जारी की है।"),
    },
    'appointment_cancelled_patient': {
        'en': ("Appointment Cancelled", "Patient {patient_name} has cancelled consultation scheduled for {date}."),
        'ta': ("சந்திப்பு ரத்து செய்யப்பட்டது", "{date} அன்று திட்டமிடப்பட்ட ஆலோசனையை நோயாளி {patient_name} ரத்து செய்துள்ளார்."),
        'hi': ("अपॉइंटमेंट रद्द", "रोगी {patient_name} ने {date} के लिए निर्धारित परामर्श रद्द कर दिया है।"),
    },
    'new_message': {
        'en': ("New Message from {sender_name}", "{preview}"),
        'ta': ("{sender_name} இடமிருந்து புதிய செய்தி", "{preview}"),
        'hi': ("{sender_name} से नया संदेश", "{preview}"),
    },
    'doctor_verified': {
        'en': ("Doctor Verification Approved!", "Congratulations! Your medical credentials have been verified and approved by DentiAI Administration. Your profile is now live for patient appointments."),
        'ta': ("மருத்துவர் சரிபார்ப்பு அங்கீகரிக்கப்பட்டது!", "வாழ்த்துக்கள்! உங்கள் மருத்துவ சான்றுகள் DentiAI நிர்வாகத்தால் சரிபார்க்கப்பட்டு அங்கீகரிக்கப்பட்டுள்ளன. நோயாளி சந்திப்புகளுக்கு உங்கள் சுயவிவரம் இப்போது நேரலையில் உள்ளது."),
        'hi': ("डॉक्टर सत्यापन स्वीकृत!", "बधाई हो! DentiAI प्रशासन द्वारा आपकी चिकित्सा साख सत्यापित और स्वीकृत कर दी गई है। आपकी प्रोफ़ाइल अब रोगी अपॉइंटमेंट के लिए लाइव है।"),
    },
    'doctor_rejected': {
        'en': ("Doctor Verification Update", "Your verification request was not approved: {reason}. Please re-submit your credentials."),
        'ta': ("மருத்துவர் சரிபார்ப்பு புதுப்பிப்பு", "உங்கள் சரிபார்ப்பு கோரிக்கை அங்கீகரிக்கப்படவில்லை: {reason}. உங்கள் சான்றுகளை மீண்டும் சமர்ப்பிக்கவும்."),
        'hi': ("डॉक्टर सत्यापन अपडेट", "आपका सत्यापन अनुरोध स्वीकृत नहीं हुआ: {reason}। कृपया अपने प्रमाणपत्र पुनः सबमिट करें।"),
    },
}


def send_localized_notification(user, template_key, notification_type='info', link='', **kwargs):
    """Formats notification title and message in recipient's preferred language and sends it."""
    lang = getattr(user, 'preferred_language', 'en') or 'en'
    if lang not in ('en', 'ta', 'hi'):
        lang = 'en'
    templates = NOTIFICATION_TEMPLATES.get(template_key, {})
    title_tpl, msg_tpl = templates.get(lang) or templates.get('en') or ("Notification", "")
    return send_user_notification(
        user=user,
        title=title_tpl.format(**kwargs),
        message=msg_tpl.format(**kwargs),
        notification_type=notification_type,
        link=link
    )


def send_user_notification(user, title, message, notification_type='info', link=''):
    """
    Creates a RealtimeNotification in DB and broadcasts it over WebSocket to the user's personal channel.
    Synchronizes notification to MongoDB.
    """
    try:
        notif = RealtimeNotification.objects.create(
            recipient=user,
            title=title,
            message=message,
            notification_type=notification_type,
            link=link
        )
        sync_notification_to_mongo(notif)
        broadcast_realtime_event(
            f"user_{user.id}",
            "user_notification",
            {
                'notification': RealtimeNotificationSerializer(notif).data
            }
        )
        return notif
    except Exception as e:
        print(f"[Notification Error] {e}")
        return None

# ========================================================
# 1. AUTHENTICATION & PROFILE ENDPOINTS
# ========================================================

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_user(request):
    """Register a new user account with secure password hashing and MongoDB storage."""
    serializer = UserRegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        sync_user_to_mongo(user)
        return Response({
            'success': True,
            'message': 'Account registered successfully.',
            'token': token.key,
            'user': UserSerializer(user).data
        }, status=status.HTTP_201_CREATED)
    return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def login_user(request):
    """Authenticate email and password, returning an Auth Token."""
    email = request.data.get('email', '').strip().lower()
    password = request.data.get('password', '')

    if not email or not password:
        return Response({'success': False, 'message': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

    user = authenticate(request, username=email, password=password)
    if not user:
        # Check if user exists but used email
        try:
            matched_user = User.objects.get(email=email)
            if matched_user.check_password(password):
                user = matched_user
        except User.DoesNotExist:
            user = None

    if not user:
        return Response({'success': False, 'message': 'Invalid email or password.'}, status=status.HTTP_401_UNAUTHORIZED)

    if not user.is_active:
        return Response({'success': False, 'message': 'This account has been suspended by administration.'}, status=status.HTTP_403_FORBIDDEN)

    token, _ = Token.objects.get_or_create(user=user)
    user_data = UserSerializer(user).data
    doctor_data = None
    if user.role == 'doctor' and hasattr(user, 'doctor_profile'):
        doctor_data = DoctorProfileSerializer(user.doctor_profile).data

    return Response({
        'success': True,
        'message': 'Signed in successfully.',
        'token': token.key,
        'user': user_data,
        'doctor_profile': doctor_data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def guest_login(request):
    """
    Creates a lightweight guest session without credentials.
    Allows public usage of lessons, quizzes, brushing timer, and clinic finder.
    """
    guest_uuid = uuid.uuid4().hex[:12]
    guest_email = f"guest_{guest_uuid}@dentiai.local"
    guest_user = User.objects.create_user(
        email=guest_email,
        username=f"guest_{guest_uuid}",
        role='learner',
        is_guest=True,
        avatar='👤'
    )
    token, _ = Token.objects.get_or_create(user=guest_user)
    sync_user_to_mongo(guest_user)

    return Response({
        'success': True,
        'message': 'Guest session initiated.',
        'token': token.key,
        'user': UserSerializer(guest_user).data
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def logout_user(request):
    """Invalidates the user's active authentication token."""
    try:
        request.user.auth_token.delete()
    except Exception:
        pass
    return Response({'success': True, 'message': 'Signed out safely.'}, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def forgot_password(request):
    """Handles password reset request with secure instructions."""
    email = request.data.get('email', '').strip().lower()
    if not email:
        return Response({'success': False, 'message': 'Email address is required.'}, status=status.HTTP_400_BAD_REQUEST)

    try:
        user = User.objects.get(email=email)
        reset_token = uuid.uuid4().hex[:16]
        # In development, instructions are printed to console or sent via SMTP
        return Response({
            'success': True,
            'message': f"Password reset instructions have been dispatched for {email}.",
            'demo_token': reset_token
        }, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        # Don't leak user existence; return standard confirmation
        return Response({
            'success': True,
            'message': f"If an account is associated with {email}, reset instructions have been dispatched."
        }, status=status.HTTP_200_OK)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def get_current_user(request):
    """Retrieve the currently authenticated user's profile and preferences."""
    user = request.user
    user_data = UserSerializer(user).data
    doctor_data = None
    if user.role == 'doctor' and hasattr(user, 'doctor_profile'):
        doctor_data = DoctorProfileSerializer(user.doctor_profile).data

    return Response({
        'success': True,
        'user': user_data,
        'doctor_profile': doctor_data
    })


@api_view(['PUT', 'PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_profile(request):
    """Update personal preferences, font scale, high contrast, and language."""
    user = request.user
    data = request.data

    if 'name' in data:
        name = data['name'].strip()
        user.first_name = name.split(' ')[0] if name else ''
        user.last_name = ' '.join(name.split(' ')[1:]) if ' ' in name else ''
    if 'avatar' in data:
        user.avatar = data['avatar']
    if 'phone' in data:
        user.phone = data['phone']
    if 'preferred_language' in data:
        user.preferred_language = data['preferred_language']
    if 'font_size' in data:
        user.font_size = data['font_size']
    if 'high_contrast' in data:
        user.high_contrast = bool(data['high_contrast'])
    if 'reduced_motion' in data:
        user.reduced_motion = bool(data['reduced_motion'])

    user.save()
    sync_user_to_mongo(user)
    return Response({'success': True, 'message': 'Preferences saved.', 'user': UserSerializer(user).data})


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def switch_user_role(request):
    """Switch active experience mode between 'learner' and 'patient'."""
    target_role = request.data.get('role', '').lower()
    if target_role not in ['learner', 'patient', 'admin']:
        return Response({'success': False, 'message': 'Invalid role.'}, status=status.HTTP_400_BAD_REQUEST)

    if target_role == 'admin':
        if not (request.user.role == 'admin' or request.user.is_staff or request.user.is_superuser):
            return Response({'success': False, 'message': 'Administrator role requires authorized clinical credentials.'}, status=status.HTTP_403_FORBIDDEN)

    request.user.role = target_role
    request.user.save()
    sync_user_to_mongo(request.user)
    return Response({
        'success': True,
        'message': f"Switched to {target_role.upper()} mode.",
        'user': UserSerializer(request.user).data
    })


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def purge_user_data(request):
    """Permanently purges personal clinical data and logs to protect privacy."""
    user = request.user
    user.delete()
    return Response({'success': True, 'message': 'All personal records permanently deleted.'})


# ========================================================
# 2. CHAT & AI INTEGRATION ENDPOINTS
# ========================================================

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def api_status_view(request):
    """Return the status of the configured AI service (Gemini / Ollama / Grounded Base)."""
    return Response(get_ai_service_status())


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def chat_message_view(request):
    """
    Processes chat requests with clinical triage and evidence-based explanations.
    Uses the locally configured Ollama model; no Gemini API key is required.
    """
    message_text = request.data.get('message', request.data.get('query', '')).strip()
    if not message_text:
        return Response({'error': 'Message content cannot be empty.'}, status=status.HTTP_400_BAD_REQUEST)

    mode = request.data.get('mode', request.data.get('role', 'learner'))
    depth = request.data.get('depth', request.data.get('explanationMode', 'simple'))
    language = request.data.get('language', 'en')
    session_id = request.data.get('session_id')

    user = request.user if request.user.is_authenticated else None
    guest_session_id = request.data.get('guest_session_id') or (f"guest_{uuid.uuid4().hex[:8]}" if not user else '')

    # Retrieve or create session
    chat_session = None
    if session_id:
        chat_session = ChatSession.objects.filter(id=session_id).first()

    if not chat_session:
        chat_session = ChatSession.objects.create(
            user=user,
            guest_session_id=guest_session_id,
            mode=mode,
            language=language,
            title=message_text[:35] + ('...' if len(message_text) > 35 else '')
        )

    # Build conversation history for local Ollama multi-turn context (last 8 exchanges)
    prior_messages = ChatMessage.objects.filter(session=chat_session).order_by('created_at')
    conversation_history = []
    for msg in prior_messages:
        role = 'user' if msg.sender == 'user' else 'model'
        conversation_history.append({'role': role, 'text': msg.content})

    # Save user message AFTER building history (so current message isn't double-sent)
    ChatMessage.objects.create(
        session=chat_session,
        sender='user',
        content=message_text,
        explanation_depth=depth
    )

    # Generate AI / Grounded clinical response with conversation history
    try:
        ai_result = generate_chat_response(
            message_text, mode=mode, depth=depth, language=language,
            history=conversation_history
        )
    except OllamaServiceError as exc:
        return Response({
            'success': False,
            'error': str(exc),
            'provider': 'Ollama',
            'configured': False,
            'isLiveAI': False,
            'isDemoMode': False,
        }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

    # Save AI message
    ai_msg = ChatMessage.objects.create(
        session=chat_session,
        sender='ai',
        content=ai_result['content'],
        explanation_depth=depth,
        citations=ai_result.get('citations', []),
        suggested_action=ai_result.get('suggested_action', ''),
        action_link=ai_result.get('action_link', '')
    )

    citations_raw = ai_result.get('citations', [])
    formatted_sources = []
    for c in citations_raw:
        if isinstance(c, dict):
            formatted_sources.append({'name': c.get('title', c.get('name', 'Dental Reference')), 'url': c.get('url', 'https://www.ada.org')})
        elif isinstance(c, str):
            formatted_sources.append({'name': c, 'url': 'https://www.ada.org' if ('ADA' in c or 'American' in c) else 'https://www.who.int'})

    return Response({
        'session_id': chat_session.id,
        'message_id': ai_msg.id,
        'reply': ai_result['content'],
        'text': ai_result['content'],
        'citations': citations_raw,
        'sources': formatted_sources,
        'suggested_action': ai_result.get('suggested_action', ''),
        'action_link': ai_result.get('action_link', ''),
        'configured': ai_result.get('configured', False),
        'isLiveAI': ai_result.get('configured', False),
        'isDemoMode': not ai_result.get('configured', False),
        'provider': ai_result.get('provider', '')
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def chat_history_view(request):
    """Retrieve chat history sessions for the authenticated user."""
    sessions = ChatSession.objects.filter(user=request.user).order_by('-updated_at')[:10]
    serializer = ChatSessionSerializer(sessions, many=True)
    return Response({'success': True, 'sessions': serializer.data})


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def rate_chat_message(request, message_id):
    """Sets a Helpful or Unhelpful rating on an AI response."""
    msg = get_object_or_404(ChatMessage, id=message_id)
    rating = request.data.get('rating')  # 'helpful' | 'unhelpful'
    if rating not in ['helpful', 'unhelpful']:
        return Response({'error': 'Rating must be helpful or unhelpful.'}, status=status.HTTP_400_BAD_REQUEST)

    msg.helpful_rating = rating
    msg.save()
    return Response({'success': True, 'message': 'Rating recorded.'})


# ========================================================
# 3. CURRICULUM, LESSONS & QUIZZES
# ========================================================

class LessonListView(generics.ListAPIView):
    queryset = Lesson.objects.filter(is_active=True).order_by('id')
    serializer_class = LessonListSerializer
    permission_classes = [permissions.AllowAny]


class LessonDetailView(generics.RetrieveAPIView):
    queryset = Lesson.objects.filter(is_active=True)
    serializer_class = LessonDetailSerializer
    lookup_field = 'slug'
    permission_classes = [permissions.AllowAny]


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def complete_lesson_view(request, slug):
    """Mark a lesson as completed and award XP."""
    lesson = get_object_or_404(Lesson, slug=slug)
    progress, created = UserLessonProgress.objects.get_or_create(user=request.user, lesson=lesson)
    progress.completed = True
    progress.save()

    if created:
        request.user.xp += lesson.xp_reward
        request.user.save()

    return Response({
        'success': True,
        'message': f"Lesson completed! +{lesson.xp_reward} XP awarded.",
        'total_xp': request.user.xp
    })


class QuizListView(generics.ListAPIView):
    queryset = Quiz.objects.all().order_by('-created_at')
    serializer_class = QuizDetailSerializer
    permission_classes = [permissions.AllowAny]


class QuizDetailView(generics.RetrieveAPIView):
    queryset = Quiz.objects.all()
    serializer_class = QuizDetailSerializer
    permission_classes = [permissions.AllowAny]


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def submit_quiz_view(request, pk):
    """Evaluates submitted answers, records attempt, and calculates clinical accuracy."""
    quiz = get_object_or_404(Quiz, pk=pk)
    answers = request.data.get('answers', {})  # { question_id: selected_index }

    questions = quiz.questions.all()
    total = questions.count()
    correct = 0

    results = []
    for q in questions:
        user_choice = answers.get(str(q.id))
        is_correct = (user_choice is not None and int(user_choice) == q.correct_answer_index)
        if is_correct:
            correct += 1
        results.append({
            'question_id': q.id,
            'is_correct': is_correct,
            'correct_index': q.correct_answer_index,
            'explanation': q.explanation
        })

    pct = round((correct / total * 100), 1) if total > 0 else 0
    xp_earned = correct * 25

    request.user.xp += xp_earned
    request.user.save()

    QuizAttempt.objects.create(
        user=request.user,
        quiz=quiz,
        score=correct,
        total_questions=total,
        percentage=pct,
        xp_earned=xp_earned
    )

    return Response({
        'score': correct,
        'total': total,
        'percentage': pct,
        'xp_earned': xp_earned,
        'results': results
    })


class DentalGlossaryListView(generics.ListAPIView):
    queryset = DentalGlossaryItem.objects.all().order_by('term')
    serializer_class = DentalGlossaryItemSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = super().get_queryset()
        query = self.request.query_params.get('q', '').strip()
        if query:
            qs = qs.filter(term__icontains=query) | qs.filter(definition__icontains=query)
        return qs


# ========================================================
# 4. PATIENT CARE, ROUTINE & REMINDERS
# ========================================================

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def daily_routine_view(request):
    """Retrieve or update today's brushing and flossing checklist."""
    today = date.today()
    routine, _ = DailyRoutineLog.objects.get_or_create(user=request.user, date=today)

    if request.method == 'POST':
        for key in ['morning_brush', 'night_brush', 'flossing', 'mouthwash', 'tongue_clean']:
            if key in request.data:
                setattr(routine, key, bool(request.data[key]))
        if 'water_cups' in request.data:
            routine.water_cups = max(0, min(12, int(request.data['water_cups'])))
        routine.save()

    serializer = DailyRoutineLogSerializer(routine)
    return Response(serializer.data)


@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def appointment_notes_view(request):
    """Get or save appointment preparation questions and medical concerns."""
    prep, _ = AppointmentPreparation.objects.get_or_create(user=request.user)

    if request.method == 'POST':
        if 'dentist_name' in request.data:
            prep.dentist_name = request.data['dentist_name']
        if 'visit_date' in request.data:
            prep.visit_date = request.data['visit_date']
        if 'main_concerns' in request.data:
            prep.main_concerns = request.data['main_concerns']
        if 'medications' in request.data:
            prep.medications = request.data['medications']
        if 'questions' in request.data:
            prep.questions = request.data['questions']
        prep.save()

    serializer = AppointmentPreparationSerializer(prep)
    return Response(serializer.data)


class OralCareReminderListCreateView(generics.ListCreateAPIView):
    serializer_class = OralCareReminderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return OralCareReminder.objects.filter(user=self.request.user).order_by('id')

    def perform_create(self, serializer):
        reminder = serializer.save(user=self.request.user)
        sync_reminder_to_mongo(reminder)


class OralCareReminderDetailView(generics.DestroyAPIView):
    serializer_class = OralCareReminderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return OralCareReminder.objects.filter(user=self.request.user)

    def perform_destroy(self, instance):
        rem_id = instance.id
        instance.delete()
        try:
            db = get_mongodb()
            db.reminders.delete_one({'id': rem_id})
        except Exception:
            pass


# ========================================================
# 5. SAVED RESOURCES / BOOKMARKS
# ========================================================

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def saved_resources_view(request):
    """Manage saved favorite lessons and bookmarked resources."""
    if request.method == 'POST':
        res_type = request.data.get('resource_type', 'lesson')
        res_id = request.data.get('resource_id')

        if not res_id:
            return Response({'error': 'resource_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        existing = SavedResource.objects.filter(user=request.user, resource_type=res_type, resource_id=res_id)
        if existing.exists():
            existing.delete()
            return Response({'bookmarked': False, 'message': 'Bookmark removed.'})
        else:
            SavedResource.objects.create(user=request.user, resource_type=res_type, resource_id=res_id)
            return Response({'bookmarked': True, 'message': 'Resource saved to favorites.'})

    bookmarks = SavedResource.objects.filter(user=request.user).values_list('resource_id', flat=True)
    return Response({'bookmarks': list(bookmarks)})


# ========================================================
# 6. FEEDBACK SYSTEM
# ========================================================

class FeedbackListCreateView(generics.ListCreateAPIView):
    """
    Public community feedback feed and submission endpoint.
    Accepts guest submissions without registration.
    """
    serializer_class = FeedbackSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        return Feedback.objects.all().order_by('-created_at')[:20]

    def perform_create(self, serializer):
        user = self.request.user if self.request.user.is_authenticated else None
        serializer.save(user=user)


# ========================================================
# 7. CLINICS & PLACES DIRECTORY
# ========================================================

class ClinicListView(generics.ListAPIView):
    serializer_class = ClinicMetadataSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        qs = ClinicMetadata.objects.all().order_by('id')
        city = self.request.query_params.get('city')
        category = self.request.query_params.get('category')
        emergency = self.request.query_params.get('emergency')
        search = self.request.query_params.get('search')

        if city and city != 'All':
            qs = qs.filter(city=city)
        if category and category != 'All':
            qs = qs.filter(category=category)
        if emergency == 'true':
            qs = qs.filter(emergency_24x7=True)
        if search:
            qs = qs.filter(name__icontains=search) | qs.filter(address__icontains=search) | qs.filter(area__icontains=search)

        return qs


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def book_clinic_appointment(request):
    """
    Submit a patient consultation booking with authenticated ownership,
    doctor slot validation, and real-time WebSocket broadcast.
    """
    if getattr(request.user, 'role', None) != 'patient':
        return Response({'success': False, 'message': 'Only authenticated patient accounts can book appointments.'}, status=status.HTTP_403_FORBIDDEN)
    data = request.data.copy()
    doctor_id = data.get('doctor_id') or data.get('doctor')
    appt_date_str = data.get('appointment_date') or data.get('date')
    time_slot_str = data.get('time_slot') or data.get('time')

    doctor_obj = None
    if doctor_id:
        try:
            doctor_obj = DoctorProfile.objects.get(id=doctor_id)
            data['doctor'] = doctor_obj.id
            if not data.get('clinic') and doctor_obj.clinic:
                data['clinic'] = doctor_obj.clinic.id
            if not data.get('fee'):
                data['fee'] = doctor_obj.consultation_fee
        except DoctorProfile.DoesNotExist:
            return Response({'success': False, 'message': 'Specified doctor not found.'}, status=status.HTTP_404_NOT_FOUND)

    # 1. Double-booking prevention validation (Relational + MongoDB Atlas check)
    if doctor_obj and appt_date_str and time_slot_str:
        is_avail, conflict_msg = validate_and_reserve_mongo_slot(
            doctor_id=doctor_obj.id,
            appointment_date=appt_date_str,
            time_slot=time_slot_str,
            clinic_id=data.get('clinic')
        )
        if not is_avail:
            return Response({
                'success': False,
                'message': conflict_msg
            }, status=status.HTTP_400_BAD_REQUEST)

        conflict = ClinicBooking.objects.filter(
            doctor=doctor_obj,
            time_slot=time_slot_str
        ).filter(
            Q(appointment_date=appt_date_str) | Q(date=appt_date_str)
        ).exclude(status='Cancelled').exists()

        if conflict:
            return Response({
                'success': False,
                'message': f"The time slot '{time_slot_str}' on {appt_date_str} is already reserved for Dr. {doctor_obj.user.get_full_name() or doctor_obj.user.username}. Please select an alternative slot."
            }, status=status.HTTP_400_BAD_REQUEST)

    # 2. Attach authenticated patient and generate telehealth link
    if request.user.is_authenticated:
        data['patient'] = request.user.id
        if not data.get('patient_name'):
            data['patient_name'] = request.user.get_full_name() or request.user.username
        if not data.get('phone') and request.user.phone:
            data['phone'] = request.user.phone

    if not data.get('appointment_date') and appt_date_str:
        data['appointment_date'] = appt_date_str
    if not data.get('time_slot') and time_slot_str:
        data['time_slot'] = time_slot_str

    if not data.get('telehealth_room_url'):
        room_code = uuid.uuid4().hex[:10]
        data['telehealth_room_url'] = f"https://meet.dentiai.local/room/dentiai-{room_code}"

    serializer = ClinicBookingSerializer(data=data)
    if serializer.is_valid():
        booking = serializer.save()

        # Synchronize to MongoDB Atlas with unique compound constraint enforcement
        sync_ok, sync_err = sync_booking_to_mongo(booking)
        if not sync_ok:
            booking.delete()
            return Response({
                'success': False,
                'message': f"Database Conflict: {sync_err}"
            }, status=status.HTTP_400_BAD_REQUEST)

        # 3. Real-time broadcast: Lock the slot for all active browsers immediately
        broadcast_realtime_event(
            "public_appointments",
            "slot_update",
            {
                'doctor_id': doctor_obj.id if doctor_obj else None,
                'clinic_id': booking.clinic.id if booking.clinic else None,
                'date': appt_date_str,
                'time_slot': time_slot_str,
                'is_available': False
            }
        )

        # 4. Notify doctor in real time
        if doctor_obj:
            broadcast_realtime_event(
                f"doctor_{doctor_obj.id}",
                "dashboard_update",
                {
                    'event': 'new_appointment',
                    'booking': serializer.data
                }
            )
            send_localized_notification(
                user=doctor_obj.user,
                template_key='new_booking',
                notification_type='appointment',
                link="/dashboard/doctor",
                patient_name=booking.patient_name,
                date=appt_date_str,
                time=time_slot_str
            )

        # 5. Notify patient if authenticated
        if request.user.is_authenticated:
            send_localized_notification(
                user=request.user,
                template_key='appointment_requested',
                notification_type='appointment',
                link="/dashboard/patient",
                date=appt_date_str,
                time=time_slot_str
            )

        return Response({
            'success': True,
            'message': 'Appointment booking confirmed successfully.',
            'booking': serializer.data
        }, status=status.HTTP_201_CREATED)
    return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


# ========================================================
# 8. AUTHORIZED ADMINISTRATOR ENDPOINTS (PROTECTED)
# ========================================================

@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_overview_stats(request):
    """High-level analytics across learners, patients, completions, and ratings."""
    total_learners = User.objects.filter(role='learner').count()
    active_patients = User.objects.filter(role='patient').count()
    completed_modules = UserLessonProgress.objects.filter(completed=True).count()
    total_bookings = ClinicBooking.objects.count()
    feedback_average = Feedback.objects.aggregate(avg=Avg('rating'))['avg']
    return Response({
        'totalLearners': total_learners,
        'activePatients': active_patients,
        'lessonsCompleted': completed_modules,
        'clinicBookings': total_bookings,
        'avgSatisfaction': round(feedback_average, 1) if feedback_average is not None else None
    })


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_users_list(request):
    """User management directory with role and status filtering."""
    users = User.objects.all().order_by('-date_joined')
    role_filter = request.query_params.get('role')
    search = request.query_params.get('search')

    if role_filter and role_filter != 'All':
        users = users.filter(role=role_filter.lower())
    if search:
        users = users.filter(email__icontains=search) | users.filter(first_name__icontains=search)

    serializer = UserSerializer(users, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAdminRole])
def admin_toggle_user_status(request, user_id):
    """Suspend or re-activate a platform user account."""
    target_user = get_object_or_404(User, id=user_id)
    target_user.is_active = not target_user.is_active
    target_user.save()
    return Response({
        'success': True,
        'user_id': target_user.id,
        'is_active': target_user.is_active,
        'status': 'Active' if target_user.is_active else 'Suspended'
    })


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_feedback_list(request):
    """
    Authorized view of all feedback with category, rating, and date filtering,
    along with aggregate statistics.
    """
    feedbacks = Feedback.objects.all().order_by('-created_at')
    cat = request.query_params.get('category')
    rating = request.query_params.get('rating')
    date_range = request.query_params.get('date_range')

    if cat and cat != 'All':
        feedbacks = feedbacks.filter(category=cat)
    if rating and rating != 'All':
        feedbacks = feedbacks.filter(rating=int(rating))
    if date_range == '7days':
        feedbacks = feedbacks.filter(created_at__gte=datetime.now() - timedelta(days=7))
    elif date_range == '30days':
        feedbacks = feedbacks.filter(created_at__gte=datetime.now() - timedelta(days=30))

    total = Feedback.objects.count()
    avg_r = Feedback.objects.aggregate(avg=Avg('rating'))['avg']
    issues = Feedback.objects.filter(feedback_type='Issue Report').count()

    serializer = FeedbackSerializer(feedbacks, many=True)
    return Response({
        'total': total,
        'average_rating': round(avg_r, 1) if avg_r is not None else None,
        'issues_count': issues,
        'feedbacks': serializer.data
    })


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_bookings_list(request):
    """View incoming clinic consultation queue."""
    bookings = ClinicBooking.objects.all().order_by('-created_at')
    serializer = ClinicBookingSerializer(bookings, many=True)
    return Response(serializer.data)


@api_view(['POST'])
@permission_classes([IsAdminRole])
def admin_confirm_booking(request, booking_id):
    """Approve and confirm an incoming consultation booking."""
    booking = get_object_or_404(ClinicBooking, id=booking_id)
    booking.status = 'Confirmed'
    booking.save()
    return Response({'success': True, 'booking': ClinicBookingSerializer(booking).data})


# ========================================================
# 9. DOCTOR ONBOARDING, PROFILE & DASHBOARD
# ========================================================

@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register_doctor(request):
    """
    Register a dental practitioner with professional medical registration number,
    qualification, clinic details, and consultation fee.
    Account requires administrative approval before becoming publicly visible.
    """
    serializer = DoctorRegisterSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()
        token, _ = Token.objects.get_or_create(user=user)
        doctor_profile = user.doctor_profile

        # Synchronize to MongoDB Atlas
        sync_user_to_mongo(user)
        sync_doctor_to_mongo(doctor_profile)

        # Notify platform administration over WebSocket
        broadcast_realtime_event(
            "admin_monitoring",
            "new_doctor_registration",
            {
                'doctor_id': doctor_profile.id,
                'name': f"Dr. {user.get_full_name() or user.username}",
                'license_number': doctor_profile.license_number,
                'specialization': doctor_profile.specialization,
                'clinic_name': doctor_profile.clinic_name,
                'created_at': timezone.now().isoformat()
            }
        )

        return Response({
            'success': True,
            'message': 'Doctor registration submitted successfully. Your credentials are now pending verification by administration.',
            'token': token.key,
            'user': UserSerializer(user).data,
            'doctor_profile': DoctorProfileSerializer(doctor_profile).data
        }, status=status.HTTP_201_CREATED)
    return Response({'success': False, 'errors': serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsDoctorRole])
def doctor_profile_view(request):
    """Retrieve or update the authenticated doctor's professional profile and clinic info."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)

    if request.method == 'GET':
        return Response({
            'success': True,
            'profile': DoctorProfileSerializer(doctor).data
        })

    data = request.data
    updatable_fields = [
        'qualification', 'specialization', 'experience_years', 'phone',
        'consultation_fee', 'bio', 'profile_photo', 'clinic_name',
        'clinic_address', 'city', 'postcode', 'available_days',
        'working_hours', 'is_accepting_patients'
    ]
    for field in updatable_fields:
        if field in data:
            setattr(doctor, field, data[field])

    # If user's name is updated
    if 'doctor_name' in data or 'name' in data:
        full_name = data.get('doctor_name') or data.get('name')
        parts = full_name.replace('Dr.', '').replace('Dr', '').strip().split(' ')
        request.user.first_name = parts[0]
        request.user.last_name = ' '.join(parts[1:]) if len(parts) > 1 else ''
        request.user.save()

    # Update linked clinic if applicable
    if doctor.clinic:
        if 'clinic_name' in data:
            doctor.clinic.name = data['clinic_name']
        if 'clinic_address' in data:
            doctor.clinic.address = data['clinic_address']
        if 'city' in data:
            doctor.clinic.city = data['city']
        if 'phone' in data:
            doctor.clinic.phone = data['phone']
        if 'consultation_fee' in data:
            doctor.clinic.consultation_fee = data['consultation_fee']
        if 'working_hours' in data:
            doctor.clinic.open_hours = data['working_hours']
        doctor.clinic.save()

    doctor.save()
    sync_doctor_to_mongo(doctor)
    if doctor.clinic:
        sync_clinic_to_mongo(doctor.clinic)
    sync_user_to_mongo(request.user)

    return Response({
        'success': True,
        'message': 'Doctor profile updated successfully.',
        'profile': DoctorProfileSerializer(doctor).data
    })


@api_view(['GET'])
@permission_classes([IsDoctorRole])
def doctor_dashboard_overview(request):
    """
    Returns high-level KPI metrics, today's schedule, consultation counts,
    and recent bookings for the authenticated doctor.
    """
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    today = date.today()
    today_str = today.strftime('%Y-%m-%d')

    all_doctor_bookings = ClinicBooking.objects.filter(doctor=doctor)

    total_patients = all_doctor_bookings.values('phone', 'patient_name').distinct().count()
    pending_count = all_doctor_bookings.filter(status='Pending').count()
    confirmed_count = all_doctor_bookings.filter(status='Confirmed').count()
    completed_count = all_doctor_bookings.filter(status='Completed').count()

    today_bookings_qs = all_doctor_bookings.filter(
        Q(appointment_date=today) | Q(date=today_str) | Q(date__contains=today.strftime('%b %d')) | Q(date__contains=today.strftime('%B %d'))
    )
    today_count = today_bookings_qs.count()

    # Revenue
    revenue = all_doctor_bookings.filter(status__in=['Confirmed', 'Completed']).aggregate(
        total=models.Sum('fee')
    )['total'] or 0

    recent_bookings = all_doctor_bookings.order_by('-created_at')[:8]
    upcoming_today = today_bookings_qs.order_by('time_slot')

    return Response({
        'success': True,
        'doctor': DoctorProfileSerializer(doctor).data,
        'kpis': {
            'total_patients': total_patients,
            'today_appointments': today_count,
            'pending_appointments': pending_count,
            'confirmed_appointments': confirmed_count,
            'completed_appointments': completed_count,
            'total_revenue': revenue,
            'rating': doctor.rating,
            'verification_status': doctor.verification_status,
            'is_verified': doctor.is_verified
        },
        'today_schedule': ClinicBookingSerializer(upcoming_today, many=True).data,
        'recent_appointments': ClinicBookingSerializer(recent_bookings, many=True).data
    })


@api_view(['GET'])
@permission_classes([IsDoctorRole])
def doctor_appointments_list(request):
    """List appointments assigned to this doctor with status, booking_type, and date filters."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    bookings = ClinicBooking.objects.filter(doctor=doctor).order_by('-created_at')

    status_filter = request.query_params.get('status')
    btype_filter = request.query_params.get('booking_type')
    date_filter = request.query_params.get('date')
    search = request.query_params.get('search')

    if status_filter and status_filter != 'All':
        bookings = bookings.filter(status=status_filter)
    if btype_filter and btype_filter != 'All':
        bookings = bookings.filter(booking_type=btype_filter)
    if date_filter:
        bookings = bookings.filter(Q(appointment_date=date_filter) | Q(date=date_filter))
    if search:
        bookings = bookings.filter(
            Q(patient_name__icontains=search) |
            Q(phone__icontains=search) |
            Q(reason__icontains=search)
        )

    return Response({
        'success': True,
        'total': bookings.count(),
        'appointments': ClinicBookingSerializer(bookings, many=True).data
    })


@api_view(['POST'])
@permission_classes([IsDoctorRole])
def doctor_appointment_action(request, booking_id):
    """
    Perform action on an appointment:
    - 'accept': confirm booking
    - 'reject': cancel booking with reason
    - 'cancel': cancel booking
    - 'reschedule': change date and time slot
    - 'complete': mark consultation completed
    """
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    booking = get_object_or_404(ClinicBooking, id=booking_id, doctor=doctor)

    action = request.data.get('action')
    reason = request.data.get('reason', '')
    new_date = request.data.get('date') or request.data.get('appointment_date')
    new_time = request.data.get('time') or request.data.get('time_slot')

    dr_name = f"Dr. {request.user.get_full_name() or request.user.username}"

    if action == 'accept':
        booking.status = 'Confirmed'
        booking.save()
        sync_booking_to_mongo(booking)

        if booking.patient:
            send_localized_notification(
                user=booking.patient,
                template_key='appointment_confirmed',
                notification_type='appointment',
                link="/dashboard/patient",
                doctor_name=dr_name,
                date=booking.appointment_date or booking.date,
                time=booking.time_slot or booking.time
            )

    elif action == 'reject':
        booking.status = 'Cancelled'
        booking.cancellation_reason = reason or 'Declined by doctor due to schedule conflict'
        booking.save()
        sync_booking_to_mongo(booking)

        # Free up slot
        broadcast_realtime_event(
            "public_appointments",
            "slot_update",
            {
                'doctor_id': doctor.id,
                'date': str(booking.appointment_date or booking.date),
                'time_slot': booking.time_slot or booking.time,
                'is_available': True
            }
        )

        if booking.patient:
            send_localized_notification(
                user=booking.patient,
                template_key='appointment_declined',
                notification_type='alert',
                link="/dashboard/patient",
                doctor_name=dr_name,
                reason=booking.cancellation_reason
            )

    elif action == 'cancel':
        booking.status = 'Cancelled'
        booking.cancellation_reason = reason or 'Cancelled by doctor'
        booking.save()
        sync_booking_to_mongo(booking)

        # Free up slot
        broadcast_realtime_event(
            "public_appointments",
            "slot_update",
            {
                'doctor_id': doctor.id,
                'date': str(booking.appointment_date or booking.date),
                'time_slot': booking.time_slot or booking.time,
                'is_available': True
            }
        )

        if booking.patient:
            send_localized_notification(
                user=booking.patient,
                template_key='appointment_cancelled_doctor',
                notification_type='alert',
                link="/dashboard/patient",
                doctor_name=dr_name,
                reason=booking.cancellation_reason
            )

    elif action == 'reschedule':
        if not new_date or not new_time:
            return Response({'success': False, 'message': 'New date and time slot are required for rescheduling.'}, status=400)

        # MongoDB slot validation
        is_avail, conflict_msg = validate_and_reserve_mongo_slot(
            doctor_id=doctor.id,
            appointment_date=new_date,
            time_slot=new_time,
            exclude_booking_id=booking.id
        )
        if not is_avail:
            return Response({'success': False, 'message': conflict_msg}, status=400)

        # Check conflict on new slot in SQL
        conflict = ClinicBooking.objects.filter(
            doctor=doctor,
            time_slot=new_time
        ).filter(
            Q(appointment_date=new_date) | Q(date=new_date)
        ).exclude(id=booking.id).exclude(status='Cancelled').exists()

        if conflict:
            return Response({'success': False, 'message': f"The requested slot {new_time} on {new_date} is already booked."}, status=400)

        old_date = booking.appointment_date or booking.date
        old_time = booking.time_slot or booking.time

        booking.rescheduled_date = new_date
        booking.rescheduled_time = new_time
        booking.appointment_date = new_date
        booking.time_slot = new_time
        booking.date = str(new_date)
        booking.time = str(new_time)
        booking.status = 'Rescheduled'
        booking.save()
        sync_booking_to_mongo(booking)

        # Free old slot, lock new slot
        broadcast_realtime_event(
            "public_appointments",
            "slot_update",
            {
                'doctor_id': doctor.id,
                'date': str(old_date),
                'time_slot': str(old_time),
                'is_available': True
            }
        )
        broadcast_realtime_event(
            "public_appointments",
            "slot_update",
            {
                'doctor_id': doctor.id,
                'date': str(new_date),
                'time_slot': str(new_time),
                'is_available': False
            }
        )

        if booking.patient:
            send_localized_notification(
                user=booking.patient,
                template_key='appointment_rescheduled',
                notification_type='appointment',
                link="/dashboard/patient",
                doctor_name=dr_name,
                date=new_date,
                time=new_time
            )

    elif action == 'complete':
        booking.status = 'Completed'
        booking.save()
        sync_booking_to_mongo(booking)

        if booking.patient:
            send_localized_notification(
                user=booking.patient,
                template_key='consultation_completed',
                notification_type='info',
                link="/dashboard/patient",
                doctor_name=dr_name
            )

    else:
        return Response({'success': False, 'message': f"Unsupported action '{action}'."}, status=400)

    # Broadcast appointment status update to room
    broadcast_realtime_event(
        f"appointment_{booking.id}",
        "appointment_status_update",
        {
            'booking_id': booking.id,
            'status': booking.status,
            'appointment': ClinicBookingSerializer(booking).data
        }
    )

    return Response({
        'success': True,
        'message': f"Appointment {action} action completed successfully.",
        'appointment': ClinicBookingSerializer(booking).data
    })


@api_view(['POST'])
@permission_classes([IsDoctorRole])
def create_offline_booking(request):
    """
    Allows doctor or clinic staff to record an offline walk-in patient consultation.
    Enforces double-booking prevention and broadcasts live slot locks.
    """
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    data = request.data.copy()

    patient_name = data.get('patient_name', '').strip()
    phone = data.get('phone', '').strip()
    appt_date = data.get('appointment_date') or data.get('date') or str(date.today())
    time_slot = data.get('time_slot') or data.get('time') or '10:00 AM'
    reason = data.get('reason', 'Walk-in Consultation / Dental Examination')
    fee = data.get('fee') or doctor.consultation_fee

    if not patient_name or not phone:
        return Response({'success': False, 'message': 'Patient name and phone number are required.'}, status=400)

    # Double-booking check (Relational + MongoDB Atlas)
    is_avail, conflict_msg = validate_and_reserve_mongo_slot(
        doctor_id=doctor.id,
        appointment_date=appt_date,
        time_slot=time_slot
    )
    if not is_avail:
        return Response({'success': False, 'message': conflict_msg}, status=400)

    conflict = ClinicBooking.objects.filter(
        doctor=doctor,
        time_slot=time_slot
    ).filter(
        Q(appointment_date=appt_date) | Q(date=appt_date)
    ).exclude(status='Cancelled').exists()

    if conflict:
        return Response({
            'success': False,
            'message': f"Conflict: Slot {time_slot} on {appt_date} is already reserved."
        }, status=400)

    # Link existing patient user if matching phone exists
    matched_patient = User.objects.filter(phone=phone).first()

    booking = ClinicBooking.objects.create(
        clinic=doctor.clinic or ClinicMetadata.objects.first(),
        doctor=doctor,
        patient=matched_patient,
        patient_name=patient_name,
        phone=phone,
        booking_type='offline',
        date=str(appt_date),
        time=str(time_slot),
        appointment_date=appt_date,
        time_slot=time_slot,
        reason=reason,
        status='Confirmed',
        fee=fee,
        payment_status='paid' if data.get('is_paid') else 'pending'
    )

    # Synchronize to MongoDB
    sync_ok, sync_err = sync_booking_to_mongo(booking)
    if not sync_ok:
        booking.delete()
        return Response({'success': False, 'message': f"Database Conflict: {sync_err}"}, status=400)

    # Broadcast live slot lock
    broadcast_realtime_event(
        "public_appointments",
        "slot_update",
        {
            'doctor_id': doctor.id,
            'date': str(appt_date),
            'time_slot': str(time_slot),
            'is_available': False
        }
    )

    # Trigger doctor dashboard refresh
    broadcast_realtime_event(
        f"doctor_{doctor.id}",
        "dashboard_update",
        {
            'event': 'offline_walkin_created',
            'booking': ClinicBookingSerializer(booking).data
        }
    )

    return Response({
        'success': True,
        'message': f"Walk-in consultation for {patient_name} recorded successfully.",
        'booking': ClinicBookingSerializer(booking).data
    }, status=status.HTTP_201_CREATED)


@api_view(['GET', 'POST'])
@permission_classes([IsDoctorRole])
def doctor_slots_view(request):
    """List or add doctor availability slots."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)

    if request.method == 'GET':
        slots = DoctorAvailabilitySlot.objects.filter(doctor=doctor)
        day_filter = request.query_params.get('day')
        if day_filter:
            slots = slots.filter(day_of_week=day_filter)
        return Response({
            'success': True,
            'slots': DoctorAvailabilitySlotSerializer(slots, many=True).data
        })

    # POST: create a new slot
    serializer = DoctorAvailabilitySlotSerializer(data=request.data)
    if serializer.is_valid():
        slot = serializer.save(doctor=doctor)
        sync_slot_to_mongo(slot)
        return Response({
            'success': True,
            'message': 'Availability slot added.',
            'slot': DoctorAvailabilitySlotSerializer(slot).data
        }, status=status.HTTP_201_CREATED)
    return Response({'success': False, 'errors': serializer.errors}, status=400)


@api_view(['DELETE'])
@permission_classes([IsDoctorRole])
def doctor_slot_detail_view(request, slot_id):
    """Delete an availability slot."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    slot = get_object_or_404(DoctorAvailabilitySlot, id=slot_id, doctor=doctor)
    slot_id_val = slot.id
    slot.delete()
    try:
        db = get_mongodb()
        db.doctor_slots.delete_one({'id': slot_id_val})
    except Exception:
        pass
    return Response({'success': True, 'message': 'Slot removed successfully.'})


@api_view(['POST'])
@permission_classes([IsDoctorRole])
def doctor_bulk_slots_view(request):
    """Replace weekly availability slot schedule in bulk."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    slots_data = request.data.get('slots', [])

    if not isinstance(slots_data, list):
        return Response({'success': False, 'message': 'slots must be an array of slot objects.'}, status=400)

    # Remove existing active slots
    DoctorAvailabilitySlot.objects.filter(doctor=doctor).delete()
    try:
        db = get_mongodb()
        db.doctor_slots.delete_many({'doctor_id': doctor.id})
    except Exception:
        pass

    created = []
    for item in slots_data:
        slot = DoctorAvailabilitySlot.objects.create(
            doctor=doctor,
            day_of_week=item.get('day_of_week', 'Monday'),
            start_time=item.get('start_time', '09:00 AM'),
            end_time=item.get('end_time', '09:30 AM'),
            slot_duration_minutes=item.get('slot_duration_minutes', 30),
            is_active=item.get('is_active', True)
        )
        sync_slot_to_mongo(slot)
        created.append(slot)
        created.append(slot)

    return Response({
        'success': True,
        'message': f"Updated {len(created)} availability slots.",
        'slots': DoctorAvailabilitySlotSerializer(created, many=True).data
    })


@api_view(['GET'])
@permission_classes([IsDoctorRole])
def doctor_patients_list(request):
    """List distinct patients treated by or booked with this doctor."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    bookings = ClinicBooking.objects.filter(doctor=doctor).order_by('-created_at')

    patient_map = {}
    for b in bookings:
        key = b.patient_id or b.phone
        if key not in patient_map:
            patient_map[key] = {
                'id': b.patient_id,
                'name': b.patient_name,
                'phone': b.phone,
                'email': b.patient.email if b.patient else '',
                'total_visits': 1,
                'last_visit': b.appointment_date or b.date,
                'last_reason': b.reason,
                'status': b.status,
                'has_digital_record': DentalRecord.objects.filter(patient=b.patient).exists() if b.patient else False
            }
        else:
            patient_map[key]['total_visits'] += 1

    return Response({
        'success': True,
        'patients': list(patient_map.values())
    })


@api_view(['GET', 'POST', 'PUT'])
@permission_classes([IsDoctorRole])
def patient_dental_record_view(request, patient_id):
    """
    Get or update the digital dental record for a patient:
    blood group, allergies, medical conditions, and interactive teeth chart JSON.
    """
    patient = get_object_or_404(User, id=patient_id)
    record, _ = DentalRecord.objects.get_or_create(patient=patient)

    if request.method == 'GET':
        return Response({
            'success': True,
            'record': DentalRecordSerializer(record).data
        })

    data = request.data
    if 'blood_group' in data:
        record.blood_group = data['blood_group']
    if 'allergies' in data:
        record.allergies = data['allergies']
    if 'medical_conditions' in data:
        record.medical_conditions = data['medical_conditions']
    if 'emergency_contact_name' in data:
        record.emergency_contact_name = data['emergency_contact_name']
    if 'emergency_contact_phone' in data:
        record.emergency_contact_phone = data['emergency_contact_phone']
    if 'teeth_chart' in data:
        record.teeth_chart = data['teeth_chart']

    record.save()
    sync_dental_record_to_mongo(record)
    return Response({
        'success': True,
        'message': 'Patient digital dental record saved successfully.',
        'record': DentalRecordSerializer(record).data
    })


@api_view(['GET', 'POST'])
@permission_classes([IsDoctorRole])
def clinical_notes_view(request, booking_id):
    """Get or save clinical examination notes and treatment plan for a consultation."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    booking = get_object_or_404(ClinicBooking, id=booking_id, doctor=doctor)

    if request.method == 'GET':
        note = ClinicalNote.objects.filter(booking=booking).first()
        return Response({
            'success': True,
            'note': ClinicalNoteSerializer(note).data if note else None
        })

    data = request.data
    note, created = ClinicalNote.objects.get_or_create(
        booking=booking,
        defaults={
            'doctor': doctor,
            'patient': booking.patient,
            'chief_complaint': data.get('chief_complaint', booking.reason),
            'diagnosis': data.get('diagnosis', ''),
            'clinical_examination': data.get('clinical_examination', ''),
            'treatment_plan': data.get('treatment_plan', ''),
            'procedure_performed': data.get('procedure_performed', ''),
            'follow_up_date': data.get('follow_up_date') or None
        }
    )
    if not created:
        for f in ['chief_complaint', 'diagnosis', 'clinical_examination', 'treatment_plan', 'procedure_performed']:
            if f in data:
                setattr(note, f, data[f])
        if 'follow_up_date' in data:
            note.follow_up_date = data['follow_up_date'] or None
        note.save()

    sync_clinical_note_to_mongo(note)

    return Response({
        'success': True,
        'message': 'Clinical note recorded successfully.',
        'note': ClinicalNoteSerializer(note).data
    })


@api_view(['GET', 'POST'])
@permission_classes([IsDoctorRole])
def prescriptions_view(request, booking_id):
    """Get or create official electronic prescription for a consultation."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    booking = get_object_or_404(ClinicBooking, id=booking_id, doctor=doctor)

    if request.method == 'GET':
        rx = Prescription.objects.filter(booking=booking).first()
        return Response({
            'success': True,
            'prescription': PrescriptionSerializer(rx).data if rx else None
        })

    data = request.data
    medications = data.get('medications', [])
    general_advice = data.get('general_advice', 'Maintain soft diet, rinse with warm salt water.')

    rx_num = f"RX-{timezone.now().year}-{uuid.uuid4().hex[:6].upper()}"
    sig_code = f"SIG-{doctor.license_number[:4].upper()}-{uuid.uuid4().hex[:6].upper()}"

    rx, created = Prescription.objects.get_or_create(
        booking=booking,
        defaults={
            'doctor': doctor,
            'patient': booking.patient,
            'prescription_number': rx_num,
            'medications': medications,
            'general_advice': general_advice,
            'doctor_signature_code': sig_code
        }
    )
    if not created:
        rx.medications = medications
        rx.general_advice = general_advice
        rx.save()

    sync_prescription_to_mongo(rx)

    # Notify patient
    if booking.patient:
        dr_name = f"Dr. {request.user.get_full_name() or request.user.username}"
        send_localized_notification(
            user=booking.patient,
            template_key='prescription_issued',
            notification_type='prescription',
            link="/dashboard/patient",
            doctor_name=dr_name,
            rx_number=rx.prescription_number
        )

    return Response({
        'success': True,
        'message': 'Official e-prescription generated.',
        'prescription': PrescriptionSerializer(rx).data
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([IsDoctorRole])
def doctor_analytics_view(request):
    """Comprehensive practice analytics: bookings breakdown, revenues, and ratings."""
    doctor = get_object_or_404(DoctorProfile, user=request.user)
    bookings = ClinicBooking.objects.filter(doctor=doctor)

    total_count = bookings.count()
    online_count = bookings.filter(booking_type='online').count()
    offline_count = bookings.filter(booking_type='offline').count()

    confirmed_count = bookings.filter(status='Confirmed').count()
    completed_count = bookings.filter(status='Completed').count()
    cancelled_count = bookings.filter(status='Cancelled').count()

    total_revenue = bookings.filter(status__in=['Confirmed', 'Completed']).aggregate(
        s=models.Sum('fee')
    )['s'] or 0

    return Response({
        'success': True,
        'analytics': {
            'total_appointments': total_count,
            'online_appointments': online_count,
            'offline_walkins': offline_count,
            'confirmed_appointments': confirmed_count,
            'completed_appointments': completed_count,
            'cancelled_appointments': cancelled_count,
            'total_revenue': total_revenue,
            'rating': doctor.rating,
            'reviews_count': doctor.reviews_count
        }
    })


# ========================================================
# 10. PUBLIC DOCTORS DIRECTORY & REAL-TIME SLOTS
# ========================================================

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def public_doctors_list(request):
    """
    Returns verified and approved dental doctors.
    Unapproved doctors are hidden until verified by platform administration.
    """
    doctors = DoctorProfile.objects.filter(is_verified=True, verification_status='approved')

    city = request.query_params.get('city')
    specialization = request.query_params.get('specialization')
    search = request.query_params.get('search')

    if city and city != 'All':
        doctors = doctors.filter(city=city)
    if specialization and specialization != 'All':
        doctors = doctors.filter(specialization=specialization)
    if search:
        doctors = doctors.filter(
            Q(user__first_name__icontains=search) |
            Q(user__last_name__icontains=search) |
            Q(clinic_name__icontains=search) |
            Q(specialization__icontains=search)
        )

    return Response({
        'success': True,
        'total': doctors.count(),
        'doctors': DoctorProfileSerializer(doctors, many=True).data
    })


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def public_doctor_detail(request, doctor_id):
    """Returns verified doctor profile and clinic information."""
    doctor = get_object_or_404(DoctorProfile, id=doctor_id, is_verified=True, verification_status='approved')
    return Response({
        'success': True,
        'doctor': DoctorProfileSerializer(doctor).data
    })


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def public_doctor_slots(request, doctor_id):
    """
    Returns available consultation slots for a doctor on a specific date.
    Marks slots as unavailable if already booked (double-booking prevention).
    """
    doctor = get_object_or_404(DoctorProfile, id=doctor_id)
    date_str = request.query_params.get('date', str(date.today()))

    # Determine day of week
    try:
        parsed_date = datetime.strptime(date_str, '%Y-%m-%d').date()
        day_of_week = parsed_date.strftime('%A')
    except Exception:
        parsed_date = date.today()
        day_of_week = parsed_date.strftime('%A')

    # Get configured slots for this doctor on this day
    slots = DoctorAvailabilitySlot.objects.filter(doctor=doctor, day_of_week=day_of_week, is_active=True)

    # Fallback to standard slots if doctor has none configured for this day
    standard_slots = [
        "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM",
        "11:00 AM", "11:30 AM", "02:00 PM", "02:30 PM",
        "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM"
    ]

    slot_list = []
    if slots.exists():
        for s in slots:
            slot_list.append(s.start_time)
    else:
        slot_list = standard_slots

    # Query existing bookings on this date for this doctor to detect booked slots
    booked_times = set(
        ClinicBooking.objects.filter(
            doctor=doctor
        ).filter(
            Q(appointment_date=parsed_date) | Q(date=date_str)
        ).exclude(status='Cancelled').values_list('time_slot', flat=True)
    )

    result_slots = []
    for s_time in slot_list:
        result_slots.append({
            'time': s_time,
            'is_available': s_time not in booked_times
        })

    return Response({
        'success': True,
        'doctor_id': doctor.id,
        'date': str(parsed_date),
        'day_of_week': day_of_week,
        'slots': result_slots
    })


# ========================================================
# 11. PATIENT APPOINTMENTS, PRESCRIPTIONS & RECORDS
# ========================================================

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def patient_appointments_list(request):
    """Retrieve all clinic and online consultations for the authenticated patient."""
    user = request.user
    bookings = ClinicBooking.objects.filter(
        Q(patient=user) | Q(phone=user.phone) | Q(patient_name__iexact=user.get_full_name())
    ).order_by('-created_at')

    return Response({
        'success': True,
        'appointments': ClinicBookingSerializer(bookings, many=True).data
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def patient_cancel_appointment(request, booking_id):
    """Patient cancels their pending or confirmed appointment."""
    booking = get_object_or_404(ClinicBooking, id=booking_id)

    # Ensure patient owns booking or admin
    if booking.patient != request.user and getattr(request.user, 'role', '') != 'admin':
        if booking.phone != request.user.phone:
            return Response({'error': 'Unauthorized to cancel this appointment.'}, status=403)

    reason = request.data.get('reason', 'Cancelled by patient')
    booking.status = 'Cancelled'
    booking.cancellation_reason = reason
    booking.save()
    sync_booking_to_mongo(booking)

    # Free up slot in real time
    if booking.doctor:
        broadcast_realtime_event(
            "public_appointments",
            "slot_update",
            {
                'doctor_id': booking.doctor.id,
                'date': str(booking.appointment_date or booking.date),
                'time_slot': booking.time_slot or booking.time,
                'is_available': True
            }
        )
        send_localized_notification(
            user=booking.doctor.user,
            template_key='appointment_cancelled_patient',
            notification_type='alert',
            link="/dashboard/doctor",
            patient_name=booking.patient_name,
            date=booking.appointment_date or booking.date
        )

    return Response({
        'success': True,
        'message': 'Appointment cancelled successfully.',
        'appointment': ClinicBookingSerializer(booking).data
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def patient_prescriptions_list(request):
    """List all e-prescriptions issued to the authenticated patient."""
    prescriptions = Prescription.objects.filter(patient=request.user).order_by('-created_at')
    return Response({
        'success': True,
        'prescriptions': PrescriptionSerializer(prescriptions, many=True).data
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def patient_own_dental_record(request):
    """Retrieve patient's personal dental record and teeth chart."""
    record, _ = DentalRecord.objects.get_or_create(patient=request.user)
    return Response({
        'success': True,
        'record': DentalRecordSerializer(record).data
    })


# ========================================================
# 12. APPOINTMENT REAL-TIME MESSAGING & NOTIFICATIONS
# ========================================================

@api_view(['GET', 'POST'])
@permission_classes([permissions.IsAuthenticated])
def appointment_messages_view(request, booking_id):
    """Fetch chat history or send a direct consultation message between patient and doctor."""
    booking = get_object_or_404(ClinicBooking, id=booking_id)

    # Permission check: must be patient, doctor, or admin
    user = request.user
    is_doctor = hasattr(user, 'doctor_profile') and booking.doctor == user.doctor_profile
    is_patient = booking.patient == user
    is_admin = getattr(user, 'role', '') == 'admin' or user.is_staff

    if not (is_doctor or is_patient or is_admin):
        return Response({'error': 'Unauthorized to access this consultation room.'}, status=403)

    if request.method == 'GET':
        messages = AppointmentMessage.objects.filter(booking=booking).order_by('created_at')
        return Response({
            'success': True,
            'messages': AppointmentMessageSerializer(messages, many=True).data
        })

    # POST: Send new message
    msg_text = request.data.get('message', '').strip()
    if not msg_text:
        return Response({'error': 'Message content is required.'}, status=400)

    # Determine receiver
    receiver = booking.patient if is_doctor else (booking.doctor.user if booking.doctor else None)

    msg = AppointmentMessage.objects.create(
        booking=booking,
        sender=user,
        receiver=receiver,
        message=msg_text
    )

    msg_data = AppointmentMessageSerializer(msg).data

    # Broadcast via Channels room
    broadcast_realtime_event(
        f"appointment_{booking.id}_chat",
        "chat_message",
        {
            'message': msg_data
        }
    )

    # Send notification to receiver
    if receiver:
        sender_name = f"Dr. {user.get_full_name() or user.username}" if is_doctor else (user.get_full_name() or user.username)
        send_localized_notification(
            user=receiver,
            template_key='new_message',
            notification_type='chat',
            link=f"/dashboard/{'patient' if receiver.role == 'patient' else 'doctor'}",
            sender_name=sender_name,
            preview=msg_text[:100]
        )

    return Response({
        'success': True,
        'message': msg_data
    }, status=status.HTTP_201_CREATED)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def user_notifications_view(request):
    """Retrieve notification inbox for the authenticated user."""
    base_notifs = RealtimeNotification.objects.filter(recipient=request.user)
    unread_count = base_notifs.filter(is_read=False).count()
    notifs = base_notifs.order_by('-created_at')[:30]
    return Response({
        'success': True,
        'unread_count': unread_count,
        'notifications': RealtimeNotificationSerializer(notifs, many=True).data
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def mark_notifications_read(request):
    """Mark all notifications or a specific notification as read."""
    notif_id = request.data.get('notification_id')
    if notif_id:
        RealtimeNotification.objects.filter(recipient=request.user, id=notif_id).update(is_read=True)
        try:
            db = get_mongodb()
            db.notifications.update_one({'id': int(notif_id), 'recipient_id': request.user.id}, {'$set': {'is_read': True}})
        except Exception:
            pass
    else:
        RealtimeNotification.objects.filter(recipient=request.user).update(is_read=True)
        try:
            db = get_mongodb()
            db.notifications.update_many({'recipient_id': request.user.id}, {'$set': {'is_read': True}})
        except Exception:
            pass
    return Response({'success': True, 'message': 'Notifications marked as read.'})


# ========================================================
# 13. ADMIN DOCTOR VERIFICATION & REALTIME MONITORING
# ========================================================

@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_doctors_list(request):
    """List registered doctors with verification filter for administration review."""
    status_filter = request.query_params.get('status', 'all')
    doctors = DoctorProfile.objects.all().order_by('-created_at')

    if status_filter != 'all':
        doctors = doctors.filter(verification_status=status_filter)

    return Response({
        'success': True,
        'total': doctors.count(),
        'doctors': DoctorProfileSerializer(doctors, many=True).data
    })


@api_view(['POST'])
@permission_classes([IsAdminRole])
def admin_verify_doctor(request, doctor_id):
    """
    Approve or reject a doctor application.
    Approval activates the doctor's profile and clinic in public searches.
    """
    doctor = get_object_or_404(DoctorProfile, id=doctor_id)
    action = request.data.get('action')  # 'approve' | 'reject'
    reason = request.data.get('reason', '')

    if action == 'approve':
        doctor.is_verified = True
        doctor.verification_status = 'approved'
        doctor.verified_at = timezone.now()
        doctor.rejection_reason = ''
        doctor.save()

        if doctor.clinic:
            doctor.clinic.is_verified = True
            doctor.clinic.save()
            sync_clinic_to_mongo(doctor.clinic)

        sync_doctor_to_mongo(doctor)

        send_localized_notification(
            user=doctor.user,
            template_key='doctor_verified',
            notification_type='success',
            link="/dashboard/doctor"
        )

        # Broadcast live status update to doctor
        broadcast_realtime_event(
            f"doctor_{doctor.id}",
            "dashboard_update",
            {
                'event': 'doctor_verified',
                'status': 'approved'
            }
        )

        return Response({
            'success': True,
            'message': f"Dr. {doctor.user.get_full_name() or doctor.user.username} approved successfully.",
            'doctor': DoctorProfileSerializer(doctor).data
        })

    elif action == 'reject':
        doctor.is_verified = False
        doctor.verification_status = 'rejected'
        doctor.rejection_reason = reason or 'Medical registration credentials could not be validated.'
        doctor.save()
        sync_doctor_to_mongo(doctor)

        send_localized_notification(
            user=doctor.user,
            template_key='doctor_rejected',
            notification_type='alert',
            link="/dashboard/doctor",
            reason=doctor.rejection_reason
        )

        broadcast_realtime_event(
            f"doctor_{doctor.id}",
            "dashboard_update",
            {
                'event': 'doctor_verification_rejected',
                'status': 'rejected',
                'reason': doctor.rejection_reason
            }
        )

        return Response({
            'success': True,
            'message': f"Doctor application rejected.",
            'doctor': DoctorProfileSerializer(doctor).data
        })

    return Response({'error': "Action must be 'approve' or 'reject'."}, status=400)


@api_view(['GET'])
@permission_classes([IsAdminRole])
def admin_realtime_monitor(request):
    """
    Provides real-time clinical platform telemetry:
    active doctors, pending verifications, appointments today,
    telehealth sessions, and recent system activities.
    """
    today = date.today()
    active_doctors = DoctorProfile.objects.filter(is_verified=True, verification_status='approved').count()
    pending_doctors = DoctorProfile.objects.filter(verification_status='pending').count()

    today_bookings = ClinicBooking.objects.filter(
        Q(appointment_date=today) | Q(date=today.strftime('%Y-%m-%d'))
    )
    today_total = today_bookings.count()
    today_online = today_bookings.filter(booking_type='online').count()
    today_offline = today_bookings.filter(booking_type='offline').count()

    recent_bookings = ClinicBooking.objects.all().order_by('-created_at')[:5]
    satisfaction = Feedback.objects.aggregate(avg=Avg('rating'))['avg']

    return Response({
        'success': True,
        'metrics': {
            'active_doctors': active_doctors,
            'pending_doctor_verifications': pending_doctors,
            'today_appointments_total': today_total,
            'today_online_bookings': today_online,
            'today_offline_walkins': today_offline,
            'total_registered_users': User.objects.count(),
            'platform_satisfaction': round(satisfaction, 1) if satisfaction is not None else None
        },
        'recent_events': ClinicBookingSerializer(recent_bookings, many=True).data
    })


# ========================================================
# 14. MONGODB ATLAS TELEMETRY & HEALTH
# ========================================================

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def mongodb_status_view(request):
    """
    Returns live MongoDB Atlas status, connection health, and collection counts.
    Safe for inspection: never exposes sensitive credentials or connection URIs.
    """
    stats = get_mongodb_stats()
    return Response({
        'success': stats.get('status') == 'connected',
        'mongodb': stats
    })

