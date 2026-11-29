"""
Django Management Command: migrate_to_mongodb
Safely migrates all existing records from the SQLite relational database into MongoDB Atlas collections.
Creates all indexes including the unique compound index to prevent duplicate appointment bookings.
Usage:
    python backend/manage.py migrate_to_mongodb
"""

import sys
from datetime import datetime
from django.core.management.base import BaseCommand
from django.utils import timezone
from api.models import (
    User, DoctorProfile, ClinicMetadata, DoctorAvailabilitySlot,
    ClinicBooking, DentalRecord, ClinicalNote, Prescription,
    OralCareReminder, RealtimeNotification, DailyRoutineLog,
    AppointmentPreparation, SavedResource, Feedback, Lesson, Quiz
)
from api.mongodb import (
    get_mongodb, init_mongodb_indexes, sync_user_to_mongo,
    sync_doctor_to_mongo, sync_clinic_to_mongo, sync_slot_to_mongo,
    sync_booking_to_mongo, sync_dental_record_to_mongo,
    sync_clinical_note_to_mongo, sync_prescription_to_mongo,
    sync_reminder_to_mongo, sync_notification_to_mongo,
    get_mongodb_stats, ping_mongodb
)


class Command(BaseCommand):
    help = 'Safely migrates all SQLite data to MongoDB Atlas collections and initializes indexes.'

    def add_arguments(self, parser):
        parser.add_argument(
            '--drop-existing',
            action='store_true',
            help='Drop target MongoDB collections before migrating (fresh seed).'
        )

    def handle(self, *args, **options):
        self.stdout.write(self.style.MIGRATE_HEADING("=== DENTIAI MONGODB ATLAS MIGRATION TOOL ==="))

        # 1. Test MongoDB Atlas Connection
        self.stdout.write("Testing MongoDB connection...")
        is_connected, info = ping_mongodb()
        if not is_connected:
            self.stderr.write(self.style.ERROR(f"[FAILED] Cannot connect to MongoDB: {info}"))
            sys.exit(1)

        self.stdout.write(self.style.SUCCESS(f"[CONNECTED] MongoDB Version: {info.get('version')} | Database: {info.get('database')}"))

        db = get_mongodb()

        if options.get('drop_existing'):
            self.stdout.write(self.style.WARNING("Dropping existing collections as requested..."))
            for col in ['users', 'doctors', 'clinics', 'doctor_slots', 'appointments',
                        'dental_records', 'clinical_notes', 'prescriptions', 'reminders',
                        'notifications', 'routine_logs', 'appointment_prep', 'saved_resources',
                        'feedbacks', 'lessons', 'quizzes']:
                db[col].drop()
            self.stdout.write(self.style.SUCCESS("Existing collections dropped."))

        # 2. Initialize Indexes (including unique compound duplicate booking prevention)
        self.stdout.write("Initializing MongoDB Atlas indexes and uniqueness constraints...")
        index_res = init_mongodb_indexes()
        for col_name, res in index_res.items():
            self.stdout.write(f"  * {col_name}: {res}")
        self.stdout.write(self.style.SUCCESS("MongoDB indexes initialized successfully."))

        # 3. Migrate Users
        self.stdout.write("\nMigrating Users...")
        users = User.objects.all()
        user_count = 0
        for u in users:
            if sync_user_to_mongo(u):
                user_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {user_count}/{users.count()} Users to MongoDB."))

        # 4. Migrate Clinics
        self.stdout.write("Migrating Clinics...")
        clinics = ClinicMetadata.objects.all()
        clinic_count = 0
        for c in clinics:
            if sync_clinic_to_mongo(c):
                clinic_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {clinic_count}/{clinics.count()} Clinics to MongoDB."))

        # 5. Migrate Doctors
        self.stdout.write("Migrating Doctor Profiles...")
        doctors = DoctorProfile.objects.all()
        doc_count = 0
        for d in doctors:
            if sync_doctor_to_mongo(d):
                doc_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {doc_count}/{doctors.count()} Doctor Profiles to MongoDB."))

        # 6. Migrate Doctor Availability Slots
        self.stdout.write("Migrating Doctor Availability Slots...")
        slots = DoctorAvailabilitySlot.objects.all()
        slot_count = 0
        for s in slots:
            if sync_slot_to_mongo(s):
                slot_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {slot_count}/{slots.count()} Availability Slots to MongoDB."))

        # 7. Migrate Appointments & Bookings
        self.stdout.write("Migrating Appointments & Bookings...")
        bookings = ClinicBooking.objects.all()
        booking_count = 0
        duplicate_conflicts = 0
        for b in bookings:
            success, err = sync_booking_to_mongo(b)
            if success:
                booking_count += 1
            else:
                duplicate_conflicts += 1
                self.stdout.write(self.style.WARNING(f"    [Skipped duplicate/conflict booking #{b.id}]: {err}"))
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {booking_count}/{bookings.count()} Appointments to MongoDB ({duplicate_conflicts} duplicates handled)."))

        # 8. Migrate Dental Records (32-Teeth Odontogram)
        self.stdout.write("Migrating Dental Records (Teeth Charts)...")
        records = DentalRecord.objects.all()
        record_count = 0
        for r in records:
            if sync_dental_record_to_mongo(r):
                record_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {record_count}/{records.count()} Dental Records to MongoDB."))

        # 9. Migrate Clinical Notes
        self.stdout.write("Migrating Clinical Notes...")
        notes = ClinicalNote.objects.all()
        note_count = 0
        for n in notes:
            if sync_clinical_note_to_mongo(n):
                note_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {note_count}/{notes.count()} Clinical Notes to MongoDB."))

        # 10. Migrate Prescriptions
        self.stdout.write("Migrating E-Prescriptions...")
        prescriptions = Prescription.objects.all()
        rx_count = 0
        for rx in prescriptions:
            if sync_prescription_to_mongo(rx):
                rx_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {rx_count}/{prescriptions.count()} Prescriptions to MongoDB."))

        # 11. Migrate Oral Care Reminders
        self.stdout.write("Migrating Oral Care Reminders...")
        reminders = OralCareReminder.objects.all()
        rem_count = 0
        for rem in reminders:
            if sync_reminder_to_mongo(rem):
                rem_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {rem_count}/{reminders.count()} Reminders to MongoDB."))

        # 12. Migrate Realtime Notifications
        self.stdout.write("Migrating Realtime Notifications...")
        notifs = RealtimeNotification.objects.all()
        notif_count = 0
        for notif in notifs:
            if sync_notification_to_mongo(notif):
                notif_count += 1
        self.stdout.write(self.style.SUCCESS(f"  [OK] Migrated {notif_count}/{notifs.count()} Notifications to MongoDB."))

        # 13. Additional Collections: Routine Logs, Preps, Feedbacks, Lessons
        self.stdout.write("Migrating Additional Collections (Routines, Lessons, Feedback)...")
        for log in DailyRoutineLog.objects.all():
            db.routine_logs.update_one({'id': log.id}, {'$set': {
                'id': log.id,
                'user_id': log.user_id,
                'date': log.date.isoformat(),
                'morning_brush': log.morning_brush,
                'night_brush': log.night_brush,
                'flossing': log.flossing,
                'mouthwash': log.mouthwash,
                'tongue_clean': log.tongue_clean,
                'water_cups': log.water_cups
            }}, upsert=True)

        for prep in AppointmentPreparation.objects.all():
            db.appointment_prep.update_one({'user_id': prep.user_id}, {'$set': {
                'id': prep.id,
                'user_id': prep.user_id,
                'dentist_name': prep.dentist_name,
                'visit_date': prep.visit_date,
                'main_concerns': prep.main_concerns,
                'medications': prep.medications,
                'questions': prep.questions
            }}, upsert=True)

        for fb in Feedback.objects.all():
            db.feedbacks.update_one({'id': fb.id}, {'$set': {
                'id': fb.id,
                'user_id': fb.user_id,
                'name': fb.name,
                'email': fb.email,
                'role_label': fb.role_label,
                'rating': fb.rating,
                'category': fb.category,
                'feedback_type': fb.feedback_type,
                'comments': fb.comments,
                'status': fb.status,
                'created_at': fb.created_at.isoformat()
            }}, upsert=True)

        for lesson in Lesson.objects.all():
            db.lessons.update_one({'slug': lesson.slug}, {'$set': {
                'id': lesson.id,
                'slug': lesson.slug,
                'title': lesson.title,
                'category': lesson.category,
                'level': lesson.level,
                'duration': lesson.duration,
                'xp_reward': lesson.xp_reward,
                'summary': lesson.summary,
                'steps_data': lesson.steps_data,
                'is_active': lesson.is_active
            }}, upsert=True)

        for quiz in Quiz.objects.all():
            questions = list(quiz.questions.values('id', 'question_text', 'options', 'correct_answer_index', 'explanation', 'clinical_reference'))
            db.quizzes.update_one({'id': quiz.id}, {'$set': {
                'id': quiz.id,
                'title': quiz.title,
                'category': quiz.category,
                'difficulty': quiz.difficulty,
                'questions': questions
            }}, upsert=True)

        # 14. Print Summary Stats
        stats = get_mongodb_stats()
        self.stdout.write(self.style.MIGRATE_HEADING("\n=== MIGRATION SUMMARY & MONGODB ATLAS STATS ==="))
        self.stdout.write(f"Database: {stats.get('database_name')} | Status: {stats.get('status')}")
        for col_name, count in stats.get('collections', {}).items():
            self.stdout.write(f"  * {col_name:20}: {count} documents")

        self.stdout.write(self.style.SUCCESS("\n[SUCCESS] Migration to MongoDB Atlas completed successfully!"))
