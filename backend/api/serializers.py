from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import (
    User, ChatSession, ChatMessage, Lesson, UserLessonProgress,
    Quiz, QuizQuestion, QuizAttempt, Feedback, OralCareReminder,
    DailyRoutineLog, AppointmentPreparation, SavedResource,
    ClinicMetadata, ClinicBooking, DentalGlossaryItem,
    DoctorProfile, DoctorAvailabilitySlot, DentalRecord,
    ClinicalNote, Prescription, AppointmentMessage, RealtimeNotification
)


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'avatar', 'phone', 'level', 'xp', 'streak_days',
            'health_score', 'preferred_language', 'font_size',
            'high_contrast', 'reduced_motion', 'is_guest', 'date_joined'
        ]
        read_only_fields = ['id', 'date_joined', 'level', 'xp', 'streak_days', 'health_score']


class UserRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    name = serializers.CharField(write_only=True, required=False, default='')

    class Meta:
        model = User
        fields = ['email', 'password', 'name', 'role', 'avatar', 'phone', 'preferred_language']

    def create(self, validated_data):
        password = validated_data.pop('password')
        name = validated_data.pop('name', '')
        email = validated_data.pop('email')

        first_name = name.split(' ')[0] if name else ''
        last_name = ' '.join(name.split(' ')[1:]) if ' ' in name else ''

        base_username = email.split('@')[0]
        username = base_username
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"{base_username}_{counter}"
            counter += 1

        user = User.objects.create_user(
            email=email,
            password=password,
            username=username,
            first_name=first_name,
            last_name=last_name,
            **validated_data
        )
        return user


class DoctorRegisterSerializer(serializers.Serializer):
    name = serializers.CharField(required=True)
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    qualification = serializers.CharField(required=True)
    specialization = serializers.CharField(required=True)
    license_number = serializers.CharField(required=True)
    experience_years = serializers.IntegerField(default=5)
    phone = serializers.CharField(required=True)
    clinic_name = serializers.CharField(required=True)
    clinic_address = serializers.CharField(required=True)
    city = serializers.CharField(default='Metro City')
    postcode = serializers.CharField(default='10001')
    consultation_fee = serializers.IntegerField(default=50)
    bio = serializers.CharField(required=False, allow_blank=True, default='')
    profile_photo = serializers.CharField(required=False, allow_blank=True, default='')
    preferred_language = serializers.CharField(required=False, default='en')

    def validate_email(self, value):
        norm = value.strip().lower()
        if User.objects.filter(email=norm).exists():
            raise serializers.ValidationError("An account with this email address already exists.")
        return norm

    def validate_license_number(self, value):
        norm = value.strip()
        if DoctorProfile.objects.filter(license_number=norm).exists():
            raise serializers.ValidationError("This medical registration number is already registered.")
        return norm

    def create(self, validated_data):
        name = validated_data.pop('name')
        email = validated_data.pop('email')
        password = validated_data.pop('password')
        qualification = validated_data.pop('qualification')
        specialization = validated_data.pop('specialization')
        license_number = validated_data.pop('license_number')
        experience_years = validated_data.pop('experience_years', 5)
        phone = validated_data.pop('phone')
        clinic_name = validated_data.pop('clinic_name')
        clinic_address = validated_data.pop('clinic_address')
        city = validated_data.pop('city', 'Metro City')
        postcode = validated_data.pop('postcode', '10001')
        consultation_fee = validated_data.pop('consultation_fee', 50)
        bio = validated_data.pop('bio', '')
        profile_photo = validated_data.pop('profile_photo', '')
        preferred_language = validated_data.pop('preferred_language', 'en')
        if preferred_language not in ('en', 'ta', 'hi'):
            preferred_language = 'en'

        first_name = name.split(' ')[0] if name else 'Dr.'
        last_name = ' '.join(name.split(' ')[1:]) if ' ' in name else ''

        base_username = email.split('@')[0]
        username = f"dr_{base_username}"
        counter = 1
        while User.objects.filter(username=username).exists():
            username = f"dr_{base_username}_{counter}"
            counter += 1

        user = User.objects.create_user(
            email=email,
            password=password,
            username=username,
            first_name=first_name,
            last_name=last_name,
            role='doctor',
            avatar='👨‍⚕️' if 'dr' in first_name.lower() else '👩‍⚕️',
            phone=phone,
            preferred_language=preferred_language
        )

        # Create or link clinic metadata
        clinic, _ = ClinicMetadata.objects.get_or_create(
            name=clinic_name,
            city=city,
            defaults={
                'address': clinic_address,
                'postcode': postcode,
                'phone': phone,
                'lead_doctor': f"Dr. {first_name} {last_name}".strip(),
                'specialties': [specialization, "Comprehensive Dental Care"],
                'lat': 40.7128,
                'lng': -74.0060,
                'consultation_fee': consultation_fee,
                'open_hours': '09:00 AM - 06:00 PM',
                'owner': user,
                'is_verified': False  # Requires admin approval
            }
        )

        # Default availability days
        default_days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

        doctor_profile = DoctorProfile.objects.create(
            user=user,
            qualification=qualification,
            specialization=specialization,
            license_number=license_number,
            experience_years=experience_years,
            phone=phone,
            clinic=clinic,
            clinic_name=clinic_name,
            clinic_address=clinic_address,
            city=city,
            postcode=postcode,
            consultation_fee=consultation_fee,
            bio=bio or f"Dr. {first_name} {last_name} is a certified specialist in {specialization} with {experience_years}+ years of clinical expertise.",
            profile_photo=profile_photo or 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=500&q=80',
            available_days=default_days,
            working_hours='09:00 AM - 05:00 PM',
            is_verified=False,
            verification_status='pending'
        )

        # Generate default availability slots
        default_times = [
            ("09:00 AM", "09:30 AM"), ("09:30 AM", "10:00 AM"),
            ("10:00 AM", "10:30 AM"), ("10:30 AM", "11:00 AM"),
            ("11:00 AM", "11:30 AM"), ("11:30 AM", "12:00 PM"),
            ("02:00 PM", "02:30 PM"), ("02:30 PM", "03:00 PM"),
            ("03:00 PM", "03:30 PM"), ("03:30 PM", "04:00 PM"),
            ("04:00 PM", "04:30 PM"), ("04:30 PM", "05:00 PM"),
        ]
        for day in default_days:
            for start, end in default_times:
                DoctorAvailabilitySlot.objects.create(
                    doctor=doctor_profile,
                    day_of_week=day,
                    start_time=start,
                    end_time=end,
                    slot_duration_minutes=30
                )

        return user


class DoctorProfileSerializer(serializers.ModelSerializer):
    doctor_name = serializers.SerializerMethodField()
    email = serializers.ReadOnlyField(source='user.email')
    clinic_details = serializers.SerializerMethodField()

    class Meta:
        model = DoctorProfile
        fields = [
            'id', 'user', 'doctor_name', 'email', 'qualification', 'specialization',
            'experience_years', 'license_number', 'phone', 'consultation_fee', 'bio',
            'profile_photo', 'clinic', 'clinic_name', 'clinic_address', 'city', 'postcode',
            'is_verified', 'verification_status', 'rejection_reason', 'verified_at',
            'rating', 'reviews_count', 'is_accepting_patients', 'available_days',
            'working_hours', 'clinic_details', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'is_verified', 'verification_status', 'verified_at']

    def get_doctor_name(self, obj):
        name = obj.user.get_full_name().strip()
        if not name:
            name = obj.user.username
        if not name.lower().startswith('dr'):
            return f"Dr. {name}"
        return name

    def get_clinic_details(self, obj):
        if obj.clinic:
            return {
                'id': obj.clinic.id,
                'name': obj.clinic.name,
                'address': obj.clinic.address,
                'city': obj.clinic.city,
                'phone': obj.clinic.phone,
                'rating': obj.clinic.rating,
                'open_hours': obj.clinic.open_hours
            }
        return {
            'name': obj.clinic_name,
            'address': obj.clinic_address,
            'city': obj.city,
            'phone': obj.phone
        }


class DoctorAvailabilitySlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = DoctorAvailabilitySlot
        fields = ['id', 'doctor', 'day_of_week', 'date', 'start_time', 'end_time', 'slot_duration_minutes', 'max_patients', 'is_active']
        read_only_fields = ['id']


class ClinicMetadataSerializer(serializers.ModelSerializer):
    doctors_count = serializers.SerializerMethodField()
    verified_doctors = serializers.SerializerMethodField()

    class Meta:
        model = ClinicMetadata
        fields = [
            'id', 'owner', 'name', 'city', 'area', 'postcode', 'address',
            'lat', 'lng', 'category', 'phone', 'specialties',
            'lead_doctor', 'open_hours', 'rating', 'reviews_count',
            'emergency_24x7', 'directions_url', 'image_url',
            'consultation_fee', 'is_verified', 'doctors_count', 'verified_doctors'
        ]

    def get_doctors_count(self, obj):
        return obj.doctors.filter(verification_status='approved').count()

    def get_verified_doctors(self, obj):
        doctors = obj.doctors.filter(verification_status='approved')
        return [
            {
                'id': d.id,
                'name': f"Dr. {d.user.get_full_name() or d.user.username}",
                'qualification': d.qualification,
                'specialization': d.specialization,
                'experience': d.experience_years,
                'fee': d.consultation_fee,
                'photo': d.profile_photo
            }
            for d in doctors
        ]


class ClinicBookingSerializer(serializers.ModelSerializer):
    clinic_name = serializers.ReadOnlyField(source='clinic.name')
    clinic_address = serializers.ReadOnlyField(source='clinic.address')
    doctor_name = serializers.SerializerMethodField()
    doctor_specialization = serializers.SerializerMethodField()
    patient_email = serializers.ReadOnlyField(source='patient.email')

    class Meta:
        model = ClinicBooking
        fields = [
            'id', 'patient_name', 'phone', 'clinic', 'clinic_name', 'clinic_address',
            'doctor', 'doctor_name', 'doctor_specialization', 'patient', 'patient_email',
            'booking_type', 'date', 'time', 'appointment_date', 'time_slot', 'reason',
            'status', 'rescheduled_date', 'rescheduled_time', 'cancellation_reason',
            'fee', 'payment_status', 'telehealth_room_url', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_doctor_name(self, obj):
        if obj.doctor:
            name = obj.doctor.user.get_full_name().strip() or obj.doctor.user.username
            return f"Dr. {name}" if not name.lower().startswith('dr') else name
        return obj.clinic.lead_doctor if obj.clinic else 'Clinical Specialist'

    def get_doctor_specialization(self, obj):
        return obj.doctor.specialization if obj.doctor else 'Dental Surgery'


class DentalRecordSerializer(serializers.ModelSerializer):
    patient_name = serializers.SerializerMethodField()
    patient_email = serializers.ReadOnlyField(source='patient.email')

    class Meta:
        model = DentalRecord
        fields = [
            'id', 'patient', 'patient_name', 'patient_email', 'blood_group',
            'allergies', 'medical_conditions', 'emergency_contact_name',
            'emergency_contact_phone', 'teeth_chart', 'updated_at'
        ]
        read_only_fields = ['id', 'updated_at']

    def get_patient_name(self, obj):
        return obj.patient.get_full_name() or obj.patient.username


class ClinicalNoteSerializer(serializers.ModelSerializer):
    doctor_name = serializers.SerializerMethodField()
    patient_name = serializers.SerializerMethodField()

    class Meta:
        model = ClinicalNote
        fields = [
            'id', 'booking', 'doctor', 'doctor_name', 'patient', 'patient_name',
            'chief_complaint', 'diagnosis', 'clinical_examination', 'treatment_plan',
            'procedure_performed', 'follow_up_date', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.get_full_name() or obj.doctor.user.username}"

    def get_patient_name(self, obj):
        if obj.patient:
            return obj.patient.get_full_name() or obj.patient.username
        return obj.booking.patient_name if obj.booking else 'Walk-in Patient'


class PrescriptionSerializer(serializers.ModelSerializer):
    doctor_name = serializers.SerializerMethodField()
    patient_name = serializers.SerializerMethodField()
    clinic_name = serializers.SerializerMethodField()

    class Meta:
        model = Prescription
        fields = [
            'id', 'booking', 'doctor', 'doctor_name', 'patient', 'patient_name',
            'clinic_name', 'prescription_number', 'medications', 'general_advice',
            'doctor_signature_code', 'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'prescription_number', 'doctor_signature_code']

    def get_doctor_name(self, obj):
        return f"Dr. {obj.doctor.user.get_full_name() or obj.doctor.user.username}"

    def get_patient_name(self, obj):
        if obj.patient:
            return obj.patient.get_full_name() or obj.patient.username
        return obj.booking.patient_name if obj.booking else 'Walk-in Patient'

    def get_clinic_name(self, obj):
        return obj.doctor.clinic_name or (obj.doctor.clinic.name if obj.doctor.clinic else 'Apex Dental Hospital')


class AppointmentMessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()
    sender_role = serializers.ReadOnlyField(source='sender.role')

    class Meta:
        model = AppointmentMessage
        fields = ['id', 'booking', 'sender', 'sender_name', 'sender_role', 'receiver', 'message', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at', 'sender']

    def get_sender_name(self, obj):
        name = obj.sender.get_full_name() or obj.sender.username
        if obj.sender.role == 'doctor' and not name.lower().startswith('dr'):
            return f"Dr. {name}"
        return name


class RealtimeNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = RealtimeNotification
        fields = ['id', 'recipient', 'title', 'message', 'notification_type', 'link', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']


# ========================================================
# EXISTING CORE SERIALIZERS (PRESERVED)
# ========================================================

class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = [
            'id', 'session', 'sender', 'content', 'explanation_depth',
            'citations', 'suggested_action', 'action_link',
            'helpful_rating', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ChatSessionSerializer(serializers.ModelSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatSession
        fields = ['id', 'user', 'guest_session_id', 'mode', 'language', 'title', 'created_at', 'updated_at', 'messages']
        read_only_fields = ['id', 'created_at', 'updated_at']


class LessonSerializer(serializers.ModelSerializer):
    is_completed = serializers.SerializerMethodField()

    class Meta:
        model = Lesson
        fields = ['id', 'slug', 'title', 'category', 'level', 'duration', 'xp_reward', 'summary', 'image_url', 'steps_data', 'is_completed']

    def get_is_completed(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return UserLessonProgress.objects.filter(user=request.user, lesson=obj, completed=True).exists()
        return False


LessonListSerializer = LessonSerializer
LessonDetailSerializer = LessonSerializer


class QuizQuestionSerializer(serializers.ModelSerializer):
    class Meta:
        model = QuizQuestion
        fields = ['id', 'question_text', 'options', 'correct_answer_index', 'explanation', 'clinical_reference']


class QuizSerializer(serializers.ModelSerializer):
    questions = QuizQuestionSerializer(many=True, read_only=True)
    questions_count = serializers.SerializerMethodField()

    class Meta:
        model = Quiz
        fields = ['id', 'title', 'category', 'difficulty', 'questions_count', 'questions']

    def get_questions_count(self, obj):
        return obj.questions.count()


QuizDetailSerializer = QuizSerializer


class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz_title = serializers.ReadOnlyField(source='quiz.title')

    class Meta:
        model = QuizAttempt
        fields = ['id', 'user', 'quiz', 'quiz_title', 'score', 'total_questions', 'percentage', 'xp_earned', 'completed_at']
        read_only_fields = ['id', 'completed_at', 'user']


class FeedbackSerializer(serializers.ModelSerializer):
    class Meta:
        model = Feedback
        fields = ['id', 'user', 'name', 'email', 'role_label', 'rating', 'category', 'feedback_type', 'comments', 'status', 'created_at']
        read_only_fields = ['id', 'created_at']


class OralCareReminderSerializer(serializers.ModelSerializer):
    class Meta:
        model = OralCareReminder
        fields = ['id', 'user', 'title', 'time', 'frequency', 'is_active', 'created_at']
        read_only_fields = ['id', 'created_at', 'user']


class DailyRoutineLogSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyRoutineLog
        fields = ['id', 'user', 'date', 'morning_brush', 'night_brush', 'flossing', 'mouthwash', 'tongue_clean', 'water_cups']
        read_only_fields = ['id', 'user']


class AppointmentPreparationSerializer(serializers.ModelSerializer):
    class Meta:
        model = AppointmentPreparation
        fields = ['id', 'user', 'dentist_name', 'visit_date', 'main_concerns', 'medications', 'questions', 'updated_at']
        read_only_fields = ['id', 'updated_at', 'user']


class SavedResourceSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedResource
        fields = ['id', 'user', 'resource_type', 'resource_id', 'created_at']
        read_only_fields = ['id', 'created_at', 'user']


class DentalGlossaryItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = DentalGlossaryItem
        fields = ['id', 'term', 'category', 'phonetic', 'definition', 'clinical_significance', 'ta_data', 'hi_data']
