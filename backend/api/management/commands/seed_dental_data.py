from django.core.management.base import BaseCommand
from api.models import (
    User, Lesson, Quiz, QuizQuestion, Feedback, OralCareReminder,
    DailyRoutineLog, AppointmentPreparation, ClinicMetadata,
    DentalGlossaryItem, DoctorProfile, DoctorAvailabilitySlot,
    ClinicBooking, DentalRecord, ClinicalNote, Prescription
)
from api.seed_data import (
    SEED_LESSONS, SEED_QUIZZES, SEED_CLINICS, SEED_FEEDBACK, SEED_GLOSSARY
)
from datetime import date, timedelta
from django.utils import timezone
import uuid

class Command(BaseCommand):
    help = 'Seeds database with verified sample dental curriculum, clinics, users, doctors, slots, and bookings'

    def handle(self, *args, **options):
        self.stdout.write(self.style.NOTICE('Starting DentiAI dental data seeding...'))

        # 1. Create Default Users (Admin, Learner, Patient)
        admin_user, created = User.objects.get_or_create(
            email='admin@apexclinic.com',
            defaults={
                'username': 'admin_evelyn',
                'first_name': 'Dr. Evelyn',
                'last_name': 'Reed',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'avatar': '🦷'
            }
        )
        if created:
            admin_user.set_password('AdminSecurePassword2026!')
            admin_user.save()
            self.stdout.write(self.style.SUCCESS('Created default administrator: admin@apexclinic.com'))

        learner_user, created = User.objects.get_or_create(
            email='alex.rivera@university.edu',
            defaults={
                'username': 'alex_rivera',
                'first_name': 'Alex',
                'last_name': 'Rivera',
                'role': 'learner',
                'level': 4,
                'xp': 160,
                'streak_days': 9,
                'avatar': '🌟'
            }
        )
        if created:
            learner_user.set_password('LearnerPassword2026!')
            learner_user.save()
            self.stdout.write(self.style.SUCCESS('Created demo learner: alex.rivera@university.edu'))

        patient_user, created = User.objects.get_or_create(
            email='robert.chen@gmail.com',
            defaults={
                'username': 'robert_chen',
                'first_name': 'Robert',
                'last_name': 'Chen',
                'role': 'patient',
                'health_score': 88,
                'phone': '+1 (555) 234-5678',
                'avatar': '🪥'
            }
        )
        if created:
            patient_user.set_password('PatientPassword2026!')
            patient_user.phone = '+1 (555) 234-5678'
            patient_user.save()
            self.stdout.write(self.style.SUCCESS('Created demo patient: robert.chen@gmail.com'))

        # 2. Seed Lessons
        for l_data in SEED_LESSONS:
            Lesson.objects.update_or_create(
                slug=l_data['slug'],
                defaults=l_data
            )

        # 3. Seed Quizzes & Questions
        for q_data in SEED_QUIZZES:
            quiz, _ = Quiz.objects.get_or_create(
                title=q_data['title'],
                defaults={
                    'category': q_data['category'],
                    'difficulty': q_data['difficulty']
                }
            )
            for quest in q_data['questions']:
                QuizQuestion.objects.get_or_create(
                    quiz=quiz,
                    question_text=quest['question_text'],
                    defaults={
                        'options': quest['options'],
                        'correct_answer_index': quest['correct_answer_index'],
                        'explanation': quest['explanation'],
                        'clinical_reference': quest['clinical_reference']
                    }
                )

        # 4. Seed Clinics
        primary_clinic = None
        for c_data in SEED_CLINICS:
            clinic, _ = ClinicMetadata.objects.update_or_create(
                name=c_data['name'],
                defaults=c_data
            )
            if not primary_clinic:
                primary_clinic = clinic

        # 5. Seed Verified Doctor: Dr. Marcus Sterling
        doc1_user, created = User.objects.get_or_create(
            email='dr.marcus@dentiai.local',
            defaults={
                'username': 'dr_marcus',
                'first_name': 'Marcus',
                'last_name': 'Sterling',
                'role': 'doctor',
                'phone': '+1 (555) 349-8800',
                'avatar': '👨‍⚕️'
            }
        )
        if created:
            doc1_user.set_password('DoctorPassword2026!')
            doc1_user.save()

        doc1_profile, _ = DoctorProfile.objects.update_or_create(
            user=doc1_user,
            defaults={
                'qualification': 'BDS, MDS (Orthodontics & Dentofacial Orthopedics)',
                'specialization': 'Orthodontics',
                'license_number': 'DENT-REG-98421',
                'experience_years': 12,
                'phone': '+1 (555) 349-8800',
                'consultation_fee': 75,
                'clinic': primary_clinic,
                'clinic_name': primary_clinic.name if primary_clinic else 'Apex Dental Hospital',
                'clinic_address': primary_clinic.address if primary_clinic else '450 Healthcare Boulevard',
                'city': 'Metro City',
                'postcode': '10001',
                'bio': 'Dr. Marcus Sterling has over 12 years of specialized clinical experience in interceptive and comprehensive orthodontics, clear aligners, and bite correction.',
                'profile_photo': 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=500&q=80',
                'is_verified': True,
                'verification_status': 'approved',
                'verified_at': timezone.now(),
                'rating': 4.95,
                'reviews_count': 38,
                'available_days': ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
                'working_hours': '09:00 AM - 05:00 PM'
            }
        )

        # Seed Availability Slots for Dr. Marcus
        standard_times = [
            ("09:00 AM", "09:30 AM"), ("09:30 AM", "10:00 AM"),
            ("10:00 AM", "10:30 AM"), ("10:30 AM", "11:00 AM"),
            ("11:00 AM", "11:30 AM"), ("11:30 AM", "12:00 PM"),
            ("02:00 PM", "02:30 PM"), ("02:30 PM", "03:00 PM"),
            ("03:00 PM", "03:30 PM"), ("03:30 PM", "04:00 PM"),
            ("04:00 PM", "04:30 PM"), ("04:30 PM", "05:00 PM")
        ]
        for day in ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']:
            for start, end in standard_times:
                DoctorAvailabilitySlot.objects.get_or_create(
                    doctor=doc1_profile,
                    day_of_week=day,
                    start_time=start,
                    defaults={'end_time': end, 'slot_duration_minutes': 30, 'is_active': True}
                )

        # 6. Seed Pending Doctor for Admin Verification Review: Dr. Priya Sharma
        doc2_user, created = User.objects.get_or_create(
            email='dr.priya@dentiai.local',
            defaults={
                'username': 'dr_priya',
                'first_name': 'Priya',
                'last_name': 'Sharma',
                'role': 'doctor',
                'phone': '+1 (555) 782-9912',
                'avatar': '👩‍⚕️'
            }
        )
        if created:
            doc2_user.set_password('DoctorPassword2026!')
            doc2_user.save()

        DoctorProfile.objects.update_or_create(
            user=doc2_user,
            defaults={
                'qualification': 'BDS, FAGE (Cosmetic & Aesthetic Dentistry)',
                'specialization': 'Cosmetic Dentistry',
                'license_number': 'DENT-REG-43187',
                'experience_years': 7,
                'phone': '+1 (555) 782-9912',
                'consultation_fee': 65,
                'clinic': None,
                'clinic_name': 'Pearl White Aesthetic Dental Studio',
                'clinic_address': '122 Maple Avenue, Floor 2',
                'city': 'Metro City',
                'postcode': '10002',
                'bio': 'Dr. Priya Sharma specializes in smile makeovers, porcelain veneers, tooth whitening, and minimally invasive aesthetic dental restorations.',
                'profile_photo': 'https://images.unsplash.com/photo-1594824813511-309489679120?auto=format&fit=crop&w=500&q=80',
                'is_verified': False,
                'verification_status': 'pending',
                'rating': 4.8,
                'reviews_count': 14,
                'available_days': ['Tuesday', 'Wednesday', 'Thursday', 'Saturday'],
                'working_hours': '10:00 AM - 06:00 PM'
            }
        )

        # 7. Seed Sample Bookings (Online & Walk-in Offline)
        today = date.today()
        today_str = today.strftime('%Y-%m-%d')

        # Booking 1: Confirmed Online Appointment with Telehealth
        booking1, _ = ClinicBooking.objects.update_or_create(
            patient=patient_user,
            doctor=doc1_profile,
            appointment_date=today,
            time_slot="10:00 AM",
            defaults={
                'clinic': primary_clinic,
                'patient_name': patient_user.get_full_name(),
                'phone': patient_user.phone,
                'booking_type': 'online',
                'date': today_str,
                'time': '10:00 AM',
                'reason': 'Orthodontic alignment follow-up and cold sensitivity consultation',
                'status': 'Confirmed',
                'fee': 75,
                'payment_status': 'paid',
                'telehealth_room_url': 'https://meet.dentiai.local/room/dentiai-ortho-889'
            }
        )

        # Booking 2: Offline Walk-in Consultation (Doctor/desk recorded)
        ClinicBooking.objects.update_or_create(
            doctor=doc1_profile,
            appointment_date=today,
            time_slot="11:30 AM",
            defaults={
                'clinic': primary_clinic,
                'patient': None,
                'patient_name': 'Sarah Jenkins',
                'phone': '+1 (555) 912-3456',
                'booking_type': 'offline',
                'date': today_str,
                'time': '11:30 AM',
                'reason': 'Emergency chipping of right upper premolar during lunch',
                'status': 'Confirmed',
                'fee': 75,
                'payment_status': 'paid'
            }
        )

        # Booking 3: Future Pending Booking for testing actions
        tomorrow = today + timedelta(days=1)
        ClinicBooking.objects.update_or_create(
            doctor=doc1_profile,
            appointment_date=tomorrow,
            time_slot="02:30 PM",
            defaults={
                'clinic': primary_clinic,
                'patient': patient_user,
                'patient_name': 'David Morales',
                'phone': '+1 (555) 441-2900',
                'booking_type': 'online',
                'date': tomorrow.strftime('%Y-%m-%d'),
                'time': '02:30 PM',
                'reason': 'Routine preventative scaling and dental plaque examination',
                'status': 'Pending',
                'fee': 75,
                'payment_status': 'pending',
                'telehealth_room_url': 'https://meet.dentiai.local/room/dentiai-gen-441'
            }
        )

        # 8. Seed Digital Dental Record for Patient
        teeth_data = {
            '1': {'condition': 'healthy', 'notes': 'Sound tooth structure'},
            '2': {'condition': 'healthy', 'notes': 'Sound'},
            '3': {'condition': 'restored', 'notes': 'Composite restoration on occlusal surface (2024)'},
            '14': {'condition': 'crown', 'notes': 'Zirconia crown placed 2023'},
            '19': {'condition': 'filling', 'notes': 'Amalgam filling intact'},
            '30': {'condition': 'cavity', 'notes': 'Mild enamel lesion observed - recommended fluoride remineralization'},
            '31': {'condition': 'healthy', 'notes': 'Healthy'}
        }
        dental_rec, _ = DentalRecord.objects.update_or_create(
            patient=patient_user,
            defaults={
                'blood_group': 'O+',
                'allergies': 'Penicillin (mild cutaneous hives)',
                'medical_conditions': 'No cardiovascular or hypertensive conditions',
                'emergency_contact_name': 'Emily Chen (Spouse)',
                'emergency_contact_phone': '+1 (555) 987-6543',
                'teeth_chart': teeth_data
            }
        )

        # 9. Seed Clinical Note & Official E-Prescription for Booking 1
        ClinicalNote.objects.update_or_create(
            booking=booking1,
            defaults={
                'doctor': doc1_profile,
                'patient': patient_user,
                'chief_complaint': 'Mild cold sensitivity on upper left quadrant and orthodontic wire adjustment needed.',
                'diagnosis': 'Class I malocclusion under active clear aligner traction; reversible pulpitis on tooth 14 margin.',
                'clinical_examination': 'Oral mucosa healthy. Gingival sulcus depth 2-3mm. No pathological mobility.',
                'treatment_plan': 'Adjusted aligner tracking. Applied desensitizing fluoride varnish to cervical tooth 14.',
                'procedure_performed': 'Orthodontic tray verification & in-office 5% Sodium Fluoride topical varnish application.',
                'follow_up_date': today + timedelta(days=28)
            }
        )

        Prescription.objects.update_or_create(
            booking=booking1,
            defaults={
                'doctor': doc1_profile,
                'patient': patient_user,
                'prescription_number': 'RX-2026-984210',
                'medications': [
                    {
                        'name': 'Potassium Nitrate 5% & Sodium Fluoride Toothpaste',
                        'dosage': 'Pea-sized amount',
                        'frequency': 'Twice daily after meals',
                        'duration': '30 days',
                        'instructions': 'Spit thoroughly; do not rinse with water immediately after brushing.'
                    },
                    {
                        'name': 'Chlorhexidine Gluconate 0.12% Oral Rinse',
                        'dosage': '15 ml undiluted',
                        'frequency': 'Once daily at bedtime',
                        'duration': '7 days',
                        'instructions': 'Swish vigorously for 60 seconds then expectorate.'
                    }
                ],
                'general_advice': 'Avoid extremely iced beverages for 48 hours. Continue wearing clear aligners for minimum 22 hours per day.',
                'doctor_signature_code': 'SIG-98421-E8B1A2'
            }
        )

        # 10. Seed Feedback
        for fb in SEED_FEEDBACK:
            Feedback.objects.get_or_create(
                comments=fb['comments'],
                defaults=fb
            )

        # 11. Seed Dental Glossary
        for g_item in SEED_GLOSSARY:
            DentalGlossaryItem.objects.update_or_create(
                term=g_item['term'],
                defaults=g_item
            )

        # 12. Seed Patient Routine & Appointment Notes
        DailyRoutineLog.objects.get_or_create(
            user=patient_user,
            date=date.today(),
            defaults={
                'morning_brush': True,
                'night_brush': False,
                'flossing': True,
                'mouthwash': False,
                'tongue_clean': True,
                'water_cups': 6
            }
        )

        AppointmentPreparation.objects.get_or_create(
            user=patient_user,
            defaults={
                'dentist_name': 'Dr. Marcus Sterling, MDS',
                'visit_date': today_str,
                'main_concerns': 'Occasional gum bleeding when flossing upper molars and mild sensitivity to cold liquids.',
                'medications': 'Daily multivitamin, no known drug allergies.',
                'questions': [
                    'Is ultrasonic scaling recommended for my gumline?',
                    'Are there early white spot lesions forming on my molars?'
                ]
            }
        )

        # Seed Oral Care Reminders
        OralCareReminder.objects.get_or_create(
            user=patient_user,
            title='Morning Fluoride Brushing',
            defaults={'time': '07:30 AM', 'frequency': 'Daily', 'is_active': True}
        )
        OralCareReminder.objects.get_or_create(
            user=patient_user,
            title='Night Brushing & Spit Don’t Rinse',
            defaults={'time': '10:15 PM', 'frequency': 'Daily', 'is_active': True}
        )

        self.stdout.write(self.style.SUCCESS('Successfully seeded all dental healthcare data: verified doctors, pending doctors, slots, bookings, digital records, and e-prescriptions!'))
