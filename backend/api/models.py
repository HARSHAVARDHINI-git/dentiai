from django.db import models
from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.utils.translation import gettext_lazy as _
from django.utils import timezone

class UserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError(_('An email address is required.'))
        email = self.normalize_email(email)
        username = extra_fields.get('username') or email.split('@')[0]
        extra_fields['username'] = username
        user = self.model(email=email, **extra_fields)
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('role', 'admin')
        return self.create_user(email, password, **extra_fields)


class User(AbstractUser):
    ROLE_CHOICES = (
        ('learner', 'Learner'),
        ('patient', 'Patient'),
        ('doctor', 'Doctor'),
        ('admin', 'Administrator'),
    )

    email = models.EmailField(_('email address'), unique=True)
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='learner')
    avatar = models.CharField(max_length=50, default='🌟')
    phone = models.CharField(max_length=30, blank=True, default='')
    level = models.PositiveIntegerField(default=1)
    xp = models.PositiveIntegerField(default=0)
    streak_days = models.PositiveIntegerField(default=1)
    health_score = models.PositiveIntegerField(default=88)

    # Preferences & Accessibility Settings
    preferred_language = models.CharField(max_length=10, default='en')
    font_size = models.CharField(max_length=10, default='normal')  # normal, medium, large
    high_contrast = models.BooleanField(default=False)
    reduced_motion = models.BooleanField(default=False)
    is_guest = models.BooleanField(default=False)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = []

    def __str__(self):
        return f"{self.email} ({self.role})"


class ChatSession(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='chat_sessions')
    guest_session_id = models.CharField(max_length=100, blank=True, default='')
    mode = models.CharField(max_length=20, default='learner')  # learner | patient
    language = models.CharField(max_length=10, default='en')
    title = models.CharField(max_length=255, default='New Consultation')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Session {self.id} [{self.mode}] - {self.user.email if self.user else self.guest_session_id}"


class ChatMessage(models.Model):
    SENDER_CHOICES = (
        ('user', 'User'),
        ('ai', 'AI Assistant'),
        ('system', 'System Guidance'),
    )

    session = models.ForeignKey(ChatSession, on_delete=models.CASCADE, related_name='messages')
    sender = models.CharField(max_length=10, choices=SENDER_CHOICES)
    content = models.TextField()
    explanation_depth = models.CharField(max_length=20, default='simple')  # simple, detailed, step_by_step
    citations = models.JSONField(default=list, blank=True)
    suggested_action = models.CharField(max_length=255, blank=True, default='')
    action_link = models.CharField(max_length=255, blank=True, default='')
    helpful_rating = models.CharField(max_length=15, blank=True, null=True)  # helpful | unhelpful
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.sender.upper()}] {self.content[:40]}..."


class Lesson(models.Model):
    slug = models.SlugField(unique=True)
    title = models.CharField(max_length=255)
    category = models.CharField(max_length=100)
    level = models.CharField(max_length=50, default='Beginner')
    duration = models.CharField(max_length=50, default='8 min read')
    xp_reward = models.PositiveIntegerField(default=100)
    summary = models.TextField()
    image_url = models.URLField(max_length=500, blank=True, default='')
    steps_data = models.JSONField(default=list)  # array of {title, content, tip}
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.title} ({self.category})"


class UserLessonProgress(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='lesson_progress')
    lesson = models.ForeignKey(Lesson, on_delete=models.CASCADE)
    completed = models.BooleanField(default=True)
    completed_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('user', 'lesson')

    def __str__(self):
        return f"{self.user.email} - {self.lesson.title}"


class Quiz(models.Model):
    lesson = models.ForeignKey(Lesson, on_delete=models.SET_NULL, null=True, blank=True, related_name='quizzes')
    title = models.CharField(max_length=255)
    category = models.CharField(max_length=100)
    difficulty = models.CharField(max_length=20, default='Medium')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title


class QuizQuestion(models.Model):
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    options = models.JSONField(default=list)  # array of 4 strings
    correct_answer_index = models.PositiveSmallIntegerField(default=0)
    explanation = models.TextField()
    clinical_reference = models.CharField(max_length=255, blank=True, default='')

    def __str__(self):
        return f"Q: {self.question_text[:50]}..."


class QuizAttempt(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='quiz_attempts')
    quiz = models.ForeignKey(Quiz, on_delete=models.CASCADE)
    score = models.PositiveIntegerField()
    total_questions = models.PositiveIntegerField()
    percentage = models.FloatField()
    xp_earned = models.PositiveIntegerField(default=0)
    completed_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email} - {self.quiz.title}: {self.score}/{self.total_questions}"


class Feedback(models.Model):
    CATEGORY_CHOICES = (
        ('AI accuracy', 'AI accuracy'),
        ('Translation', 'Translation'),
        ('Hospital information', 'Hospital information'),
        ('UI/UX', 'UI/UX'),
        ('Technical issues', 'Technical issues'),
    )

    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='feedbacks')
    name = models.CharField(max_length=150, default='Community Member')
    email = models.EmailField(blank=True, default='')
    role_label = models.CharField(max_length=50, default='Learner')
    rating = models.PositiveSmallIntegerField(default=5)  # 1 to 5
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='AI accuracy')
    feedback_type = models.CharField(max_length=30, default='Suggestion')  # Suggestion | Issue Report
    comments = models.TextField()
    status = models.CharField(max_length=20, default='Pending')  # Pending, Reviewed, Resolved
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"[{self.category}] {self.name} ({self.rating}★): {self.comments[:30]}..."


class OralCareReminder(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reminders')
    title = models.CharField(max_length=150)
    time = models.CharField(max_length=50, default='08:00 AM')
    frequency = models.CharField(max_length=50, default='Daily')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.user.email} - {self.title} at {self.time}"


class DailyRoutineLog(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='routine_logs')
    date = models.DateField()
    morning_brush = models.BooleanField(default=False)
    night_brush = models.BooleanField(default=False)
    flossing = models.BooleanField(default=False)
    mouthwash = models.BooleanField(default=False)
    tongue_clean = models.BooleanField(default=False)
    water_cups = models.PositiveSmallIntegerField(default=6)

    class Meta:
        unique_together = ('user', 'date')

    def __str__(self):
        return f"{self.user.email} - {self.date}"


class AppointmentPreparation(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='appointment_preparation')
    dentist_name = models.CharField(max_length=150, default='Dr. Evelyn Reed')
    visit_date = models.CharField(max_length=50, default='2026-11-12')
    main_concerns = models.TextField(blank=True, default='')
    medications = models.TextField(blank=True, default='')
    questions = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Prep for {self.user.email} with {self.dentist_name}"


class SavedResource(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_resources')
    resource_type = models.CharField(max_length=30, default='lesson')  # lesson | clinic | glossary
    resource_id = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'resource_type', 'resource_id')

    def __str__(self):
        return f"{self.user.email} saved {self.resource_type}:{self.resource_id}"


class ClinicMetadata(models.Model):
    owner = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='owned_clinics')
    name = models.CharField(max_length=255)
    city = models.CharField(max_length=100)
    area = models.CharField(max_length=100, blank=True, default='')
    postcode = models.CharField(max_length=20, blank=True, default='')
    address = models.CharField(max_length=255)
    lat = models.FloatField()
    lng = models.FloatField()
    category = models.CharField(max_length=50, default='General')  # Emergency, Pediatric, Orthodontics, General
    phone = models.CharField(max_length=50)
    specialties = models.JSONField(default=list)
    lead_doctor = models.CharField(max_length=150)
    open_hours = models.CharField(max_length=100)
    rating = models.FloatField(default=4.8)
    reviews_count = models.PositiveIntegerField(default=100)
    emergency_24x7 = models.BooleanField(default=False)
    directions_url = models.URLField(max_length=500, blank=True, default='')
    image_url = models.URLField(max_length=500, blank=True, default='')
    consultation_fee = models.PositiveIntegerField(default=50)
    is_verified = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)

    def __str__(self):
        return f"{self.name} ({self.city})"


class DoctorProfile(models.Model):
    SPECIALIZATION_CHOICES = (
        ('General Dentistry', 'General Dentistry'),
        ('Orthodontics', 'Orthodontics & Dentofacial Orthopedics'),
        ('Endodontics', 'Endodontics (Root Canal Specialist)'),
        ('Periodontics', 'Periodontics (Gum Disease Specialist)'),
        ('Pediatric Dentistry', 'Pediatric Dentistry (Pedodontics)'),
        ('Oral & Maxillofacial Surgery', 'Oral & Maxillofacial Surgery'),
        ('Prosthodontics', 'Prosthodontics & Implants'),
        ('Cosmetic Dentistry', 'Cosmetic & Aesthetic Dentistry'),
    )

    VERIFICATION_CHOICES = (
        ('pending', 'Pending Review'),
        ('approved', 'Verified & Approved'),
        ('rejected', 'Rejected / Re-submission Requested'),
    )

    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='doctor_profile')
    qualification = models.CharField(max_length=150, default='BDS')
    specialization = models.CharField(max_length=100, choices=SPECIALIZATION_CHOICES, default='General Dentistry')
    experience_years = models.PositiveIntegerField(default=5)
    license_number = models.CharField(max_length=100, unique=True)  # Medical Registration Number
    phone = models.CharField(max_length=50, blank=True, default='')
    consultation_fee = models.PositiveIntegerField(default=50)
    bio = models.TextField(blank=True, default='')
    profile_photo = models.CharField(max_length=500, blank=True, default='')
    clinic = models.ForeignKey(ClinicMetadata, on_delete=models.SET_NULL, null=True, blank=True, related_name='doctors')
    clinic_name = models.CharField(max_length=255, blank=True, default='')
    clinic_address = models.CharField(max_length=255, blank=True, default='')
    city = models.CharField(max_length=100, blank=True, default='Metro City')
    postcode = models.CharField(max_length=30, blank=True, default='')
    is_verified = models.BooleanField(default=False)
    verification_status = models.CharField(max_length=30, choices=VERIFICATION_CHOICES, default='pending')
    rejection_reason = models.TextField(blank=True, default='')
    verified_at = models.DateTimeField(null=True, blank=True)
    rating = models.FloatField(default=4.9)
    reviews_count = models.PositiveIntegerField(default=15)
    is_accepting_patients = models.BooleanField(default=True)
    available_days = models.JSONField(default=list, blank=True)  # e.g. ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
    working_hours = models.CharField(max_length=100, default='09:00 AM - 05:00 PM')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Dr. {self.user.get_full_name() or self.user.username} ({self.specialization}) - {self.verification_status}"


class DoctorAvailabilitySlot(models.Model):
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='availability_slots')
    day_of_week = models.CharField(max_length=20, default='Monday')
    date = models.DateField(null=True, blank=True)
    start_time = models.CharField(max_length=20, default='09:00 AM')
    end_time = models.CharField(max_length=20, default='09:30 AM')
    slot_duration_minutes = models.PositiveIntegerField(default=30)
    max_patients = models.PositiveIntegerField(default=1)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['day_of_week', 'start_time']

    def __str__(self):
        return f"{self.doctor.user.get_full_name()} slot: {self.day_of_week} {self.start_time}-{self.end_time}"


class ClinicBooking(models.Model):
    BOOKING_TYPE_CHOICES = (
        ('online', 'Online Booking'),
        ('offline', 'Walk-in (Offline)'),
    )

    STATUS_CHOICES = (
        ('Pending', 'Pending'),
        ('Confirmed', 'Confirmed'),
        ('Completed', 'Completed'),
        ('Cancelled', 'Cancelled'),
        ('Rescheduled', 'Rescheduled'),
    )

    patient_name = models.CharField(max_length=150)
    phone = models.CharField(max_length=50)
    clinic = models.ForeignKey(ClinicMetadata, on_delete=models.CASCADE, related_name='bookings')
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='bookings')
    patient = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='patient_bookings')
    booking_type = models.CharField(max_length=20, choices=BOOKING_TYPE_CHOICES, default='online')
    date = models.CharField(max_length=50)  # e.g. "2026-11-30"
    time = models.CharField(max_length=50)  # e.g. "10:00 AM"
    appointment_date = models.DateField(null=True, blank=True)
    time_slot = models.CharField(max_length=50, blank=True, default='')
    reason = models.TextField()
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='Pending')
    rescheduled_date = models.DateField(null=True, blank=True)
    rescheduled_time = models.CharField(max_length=50, blank=True, default='')
    cancellation_reason = models.TextField(blank=True, default='')
    fee = models.DecimalField(max_digits=10, decimal_places=2, default=50.00)
    payment_status = models.CharField(max_length=20, default='pending')  # pending, paid, waived
    telehealth_room_url = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"[{self.booking_type.upper()}] {self.patient_name} with {self.clinic.name} ({self.status})"


class DentalRecord(models.Model):
    patient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='dental_records')
    blood_group = models.CharField(max_length=10, blank=True, default='Unknown')
    allergies = models.TextField(blank=True, default='')
    medical_conditions = models.TextField(blank=True, default='')
    emergency_contact_name = models.CharField(max_length=150, blank=True, default='')
    emergency_contact_phone = models.CharField(max_length=50, blank=True, default='')
    teeth_chart = models.JSONField(default=dict, blank=True)  # { "11": "healthy", "12": "decay", ... }
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Dental Record: {self.patient.email}"


class ClinicalNote(models.Model):
    booking = models.ForeignKey(ClinicBooking, on_delete=models.CASCADE, related_name='clinical_notes')
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='authored_notes')
    patient = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='clinical_notes')
    chief_complaint = models.TextField()
    diagnosis = models.TextField()
    clinical_examination = models.TextField(blank=True, default='')
    treatment_plan = models.TextField(blank=True, default='')
    procedure_performed = models.CharField(max_length=255, blank=True, default='')
    follow_up_date = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        pat_str = self.patient.email if self.patient else (self.booking.patient_name if self.booking else 'Patient')
        return f"Note by Dr. {self.doctor.user.last_name} for {pat_str} ({self.created_at.date()})"


class Prescription(models.Model):
    booking = models.ForeignKey(ClinicBooking, on_delete=models.CASCADE, related_name='prescriptions')
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='prescriptions')
    patient = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, related_name='prescriptions')
    prescription_number = models.CharField(max_length=50, unique=True)
    medications = models.JSONField(default=list)  # [{name, dosage, frequency, duration, instructions}]
    general_advice = models.TextField(blank=True, default='')
    doctor_signature_code = models.CharField(max_length=100, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        pat_str = self.patient.email if self.patient else (self.booking.patient_name if self.booking else 'Patient')
        return f"Prescription #{self.prescription_number} for {pat_str}"


class AppointmentMessage(models.Model):
    booking = models.ForeignKey(ClinicBooking, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_appointment_messages')
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_appointment_messages')
    message = models.TextField()
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return f"Msg from {self.sender.email} to {self.receiver.email} on Booking #{self.booking.id}"


class RealtimeNotification(models.Model):
    recipient = models.ForeignKey(User, on_delete=models.CASCADE, related_name='realtime_notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=50, default='general')
    link = models.CharField(max_length=255, blank=True, default='')
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification to {self.recipient.email}: {self.title}"


class DentalGlossaryItem(models.Model):
    term = models.CharField(max_length=150, unique=True)
    category = models.CharField(max_length=50)
    phonetic = models.CharField(max_length=100, blank=True, default='')
    definition = models.TextField()
    clinical_significance = models.TextField(blank=True, default='')
    ta_data = models.JSONField(default=dict, blank=True)
    hi_data = models.JSONField(default=dict, blank=True)

    def __str__(self):
        return self.term
