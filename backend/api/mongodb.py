"""
MongoDB Atlas Integration & Service Layer for DentiAI.
Provides high-performance connection pooling, index management (including compound unique constraints
to prevent double booking), collection schemas, document synchronization, and patient/doctor isolated queries.
"""

import os
import logging
from datetime import datetime, date
from decimal import Decimal
from bson import ObjectId
from pymongo import MongoClient, ASCENDING, DESCENDING
from pymongo.errors import DuplicateKeyError, PyMongoError, ServerSelectionTimeoutError
from django.conf import settings

logger = logging.getLogger(__name__)

# Global client cache
_mongo_client = None
_mongo_db = None


def get_mongo_uri():
    """Retrieve MongoDB URI from Django settings or environment."""
    return getattr(settings, 'MONGODB_URI', os.getenv('MONGODB_URI', 'mongodb://127.0.0.1:27017/dentiai_atlas'))


def get_mongo_db_name():
    """Retrieve MongoDB Database Name."""
    return getattr(settings, 'MONGODB_DB_NAME', os.getenv('MONGODB_DB_NAME', 'dentiai_atlas'))


def get_mongo_client():
    """
    Returns a thread-safe singleton MongoClient with Atlas SRV and connection pooling support.
    """
    global _mongo_client
    if _mongo_client is None:
        uri = get_mongo_uri()
        timeout = getattr(settings, 'MONGODB_TIMEOUT_MS', int(os.getenv('MONGODB_TIMEOUT_MS', 5000)))
        pool_size = getattr(settings, 'MONGODB_MAX_POOL_SIZE', int(os.getenv('MONGODB_MAX_POOL_SIZE', 50)))
        
        try:
            _mongo_client = MongoClient(
                uri,
                serverSelectionTimeoutMS=timeout,
                connectTimeoutMS=timeout,
                maxPoolSize=pool_size,
                appname='DentiAI-Backend'
            )
        except Exception as e:
            logger.error(f"[MongoDB Client Error] Failed to initialize client for {uri}: {e}")
            raise
    return _mongo_client


def get_mongodb():
    """
    Returns the target MongoDB database instance.
    """
    global _mongo_db
    if _mongo_db is None:
        client = get_mongo_client()
        db_name = get_mongo_db_name()
        _mongo_db = client[db_name]
    return _mongo_db


def ping_mongodb():
    """
    Checks connection health to MongoDB Atlas / server.
    Returns (status: bool, info_or_error: dict/str).
    """
    try:
        client = get_mongo_client()
        info = client.server_info()
        return True, {
            'version': info.get('version', 'unknown'),
            'database': get_mongo_db_name(),
            'ok': True
        }
    except ServerSelectionTimeoutError as e:
        return False, f"Server selection timeout: {e}"
    except Exception as e:
        return False, str(e)


# ========================================================
# INDEX CREATION & CONSTRAINT ENFORCEMENT
# ========================================================

def init_mongodb_indexes():
    """
    Configures indexes across all collections.
    Crucially creates the UNIQUE compound index to prevent duplicate appointment bookings!
    """
    db = get_mongodb()
    results = {}

    # 1. Users collection
    try:
        db.users.create_index([("email", ASCENDING)], unique=True)
        db.users.create_index([("id", ASCENDING)], unique=True)
        db.users.create_index([("role", ASCENDING)])
        results['users'] = "Indexed (unique: email, id; index: role)"
    except Exception as e:
        results['users'] = f"Error: {e}"

    # 2. Doctors collection
    try:
        db.doctors.create_index([("license_number", ASCENDING)], unique=True)
        db.doctors.create_index([("user_id", ASCENDING)], unique=True)
        db.doctors.create_index([("id", ASCENDING)], unique=True)
        db.doctors.create_index([("verification_status", ASCENDING)])
        db.doctors.create_index([("city", ASCENDING)])
        results['doctors'] = "Indexed (unique: license_number, user_id, id)"
    except Exception as e:
        results['doctors'] = f"Error: {e}"

    # 3. Clinics collection
    try:
        db.clinics.create_index([("id", ASCENDING)], unique=True)
        db.clinics.create_index([("city", ASCENDING)])
        db.clinics.create_index([("category", ASCENDING)])
        results['clinics'] = "Indexed (unique: id; index: city, category)"
    except Exception as e:
        results['clinics'] = f"Error: {e}"

    # 4. Doctor Availability Slots collection
    try:
        db.doctor_slots.create_index([("id", ASCENDING)], unique=True)
        db.doctor_slots.create_index([("doctor_id", ASCENDING), ("date", ASCENDING), ("start_time", ASCENDING)])
        results['doctor_slots'] = "Indexed (unique: id; compound: doctor_id + date + start_time)"
    except Exception as e:
        results['doctor_slots'] = f"Error: {e}"

    # 5. Appointments / Bookings collection
    # REQUIREMENT 8: Prevent duplicate appointment bookings using proper database validation!
    # A doctor cannot have two active appointments at the same date and time slot.
    try:
        db.appointments.create_index([("id", ASCENDING)], unique=True)
        
        # Unique Compound Index: Doctor + Date + Time Slot
        # Only enforces uniqueness for active slots: Pending, Confirmed, Rescheduled
        db.appointments.create_index(
            [
                ("doctor_id", ASCENDING),
                ("appointment_date", ASCENDING),
                ("time_slot", ASCENDING)
            ],
            unique=True,
            name="uniq_doctor_active_slot",
            partialFilterExpression={
                "status": {"$in": ["Pending", "Confirmed", "Rescheduled"]},
                "doctor_id": {"$exists": True},
                "appointment_date": {"$exists": True},
                "time_slot": {"$exists": True}
            }
        )

        # Unique Compound Index: Clinic + Doctor + Date + Time Slot
        db.appointments.create_index(
            [
                ("clinic_id", ASCENDING),
                ("doctor_id", ASCENDING),
                ("appointment_date", ASCENDING),
                ("time_slot", ASCENDING)
            ],
            unique=True,
            name="uniq_clinic_doctor_slot",
            partialFilterExpression={
                "status": {"$in": ["Pending", "Confirmed", "Rescheduled"]},
                "appointment_date": {"$exists": True},
                "time_slot": {"$exists": True}
            }
        )

        # Patient isolation & history index
        db.appointments.create_index([("patient_id", ASCENDING), ("created_at", DESCENDING)])
        # Doctor isolation index
        db.appointments.create_index([("doctor_id", ASCENDING), ("created_at", DESCENDING)])
        db.appointments.create_index([("status", ASCENDING)])
        results['appointments'] = "Indexed (unique compound: doctor+date+slot, clinic+doctor+date+slot, patient_id, doctor_id)"
    except Exception as e:
        results['appointments'] = f"Error: {e}"

    # 6. Dental Records (Patient-wise isolation)
    try:
        db.dental_records.create_index([("patient_id", ASCENDING)], unique=True)
        results['dental_records'] = "Indexed (unique: patient_id)"
    except Exception as e:
        results['dental_records'] = f"Error: {e}"

    # 7. Clinical Notes (Doctor and Patient isolation)
    try:
        db.clinical_notes.create_index([("id", ASCENDING)], unique=True)
        db.clinical_notes.create_index([("booking_id", ASCENDING)])
        db.clinical_notes.create_index([("patient_id", ASCENDING)])
        db.clinical_notes.create_index([("doctor_id", ASCENDING)])
        results['clinical_notes'] = "Indexed (unique: id; index: booking_id, patient_id, doctor_id)"
    except Exception as e:
        results['clinical_notes'] = f"Error: {e}"

    # 8. Prescriptions (Doctor and Patient isolation)
    try:
        db.prescriptions.create_index([("id", ASCENDING)], unique=True)
        db.prescriptions.create_index([("prescription_number", ASCENDING)], unique=True)
        db.prescriptions.create_index([("booking_id", ASCENDING)])
        db.prescriptions.create_index([("patient_id", ASCENDING)])
        db.prescriptions.create_index([("doctor_id", ASCENDING)])
        results['prescriptions'] = "Indexed (unique: prescription_number, id; index: patient_id, doctor_id)"
    except Exception as e:
        results['prescriptions'] = f"Error: {e}"

    # 9. Reminders (Patient-wise)
    try:
        db.reminders.create_index([("id", ASCENDING)], unique=True)
        db.reminders.create_index([("user_id", ASCENDING), ("is_active", ASCENDING)])
        results['reminders'] = "Indexed (unique: id; index: user_id + is_active)"
    except Exception as e:
        results['reminders'] = f"Error: {e}"

    # 10. Realtime Notifications (User-wise)
    try:
        db.notifications.create_index([("id", ASCENDING)], unique=True)
        db.notifications.create_index([("recipient_id", ASCENDING), ("is_read", ASCENDING), ("created_at", DESCENDING)])
        results['notifications'] = "Indexed (unique: id; index: recipient_id + is_read + created_at)"
    except Exception as e:
        results['notifications'] = f"Error: {e}"

    return results


# ========================================================
# SERIALIZATION & CONVERSION UTILITIES
# ========================================================

def format_doc_for_api(doc):
    """
    Cleans a MongoDB BSON document for JSON API output:
    - Converts ObjectId to string (_id -> _id_str or removed)
    - Converts datetime and date objects to ISO strings
    - Converts Decimal to float
    """
    if doc is None:
        return None
    if isinstance(doc, list):
        return [format_doc_for_api(item) for item in doc]
    if not isinstance(doc, dict):
        return doc

    clean = {}
    for k, v in doc.items():
        if k == '_id':
            clean['mongo_id'] = str(v)
            continue
        if isinstance(v, ObjectId):
            clean[k] = str(v)
        elif isinstance(v, (datetime, date)):
            clean[k] = v.isoformat()
        elif isinstance(v, Decimal):
            clean[k] = float(v)
        elif isinstance(v, dict):
            clean[k] = format_doc_for_api(v)
        elif isinstance(v, list):
            clean[k] = [format_doc_for_api(item) for item in v]
        else:
            clean[k] = v
    return clean


# ========================================================
# DATA SYNCHRONIZATION HELPERS (SQLITE/DJANGO -> MONGODB)
# ========================================================

def sync_user_to_mongo(user):
    """Synchronize a Django User model instance to MongoDB users collection."""
    try:
        db = get_mongodb()
        doc = {
            'id': user.id,
            'email': user.email,
            'username': user.username,
            'first_name': user.first_name,
            'last_name': user.last_name,
            'role': user.role,
            'avatar': getattr(user, 'avatar', '🌟'),
            'phone': getattr(user, 'phone', ''),
            'level': getattr(user, 'level', 1),
            'xp': getattr(user, 'xp', 0),
            'streak_days': getattr(user, 'streak_days', 1),
            'health_score': getattr(user, 'health_score', 88),
            'preferred_language': getattr(user, 'preferred_language', 'en'),
            'font_size': getattr(user, 'font_size', 'normal'),
            'high_contrast': getattr(user, 'high_contrast', False),
            'reduced_motion': getattr(user, 'reduced_motion', False),
            'is_guest': getattr(user, 'is_guest', False),
            'is_active': user.is_active,
            'date_joined': user.date_joined.isoformat() if hasattr(user, 'date_joined') and user.date_joined else None,
            'last_login': user.last_login.isoformat() if user.last_login else None,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.users.update_one({'id': user.id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - User {user.id}]: {e}")
        return False


def sync_doctor_to_mongo(doctor_profile):
    """Synchronize DoctorProfile instance to MongoDB doctors collection."""
    try:
        db = get_mongodb()
        u = doctor_profile.user
        doc = {
            'id': doctor_profile.id,
            'user_id': u.id,
            'user_email': u.email,
            'full_name': u.get_full_name() or f"Dr. {u.last_name or u.username}",
            'qualification': doctor_profile.qualification,
            'specialization': doctor_profile.specialization,
            'experience_years': doctor_profile.experience_years,
            'license_number': doctor_profile.license_number,
            'phone': doctor_profile.phone or u.phone,
            'consultation_fee': doctor_profile.consultation_fee,
            'bio': doctor_profile.bio,
            'profile_photo': doctor_profile.profile_photo,
            'clinic_id': doctor_profile.clinic_id if doctor_profile.clinic else None,
            'clinic_name': doctor_profile.clinic_name or (doctor_profile.clinic.name if doctor_profile.clinic else ''),
            'clinic_address': doctor_profile.clinic_address or (doctor_profile.clinic.address if doctor_profile.clinic else ''),
            'city': doctor_profile.city,
            'postcode': doctor_profile.postcode,
            'is_verified': doctor_profile.is_verified,
            'verification_status': doctor_profile.verification_status,
            'rejection_reason': doctor_profile.rejection_reason,
            'verified_at': doctor_profile.verified_at.isoformat() if doctor_profile.verified_at else None,
            'rating': doctor_profile.rating,
            'reviews_count': doctor_profile.reviews_count,
            'is_accepting_patients': doctor_profile.is_accepting_patients,
            'available_days': doctor_profile.available_days,
            'working_hours': doctor_profile.working_hours,
            'created_at': doctor_profile.created_at.isoformat() if doctor_profile.created_at else None,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.doctors.update_one({'id': doctor_profile.id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - Doctor {doctor_profile.id}]: {e}")
        return False


def sync_clinic_to_mongo(clinic):
    """Synchronize ClinicMetadata instance to MongoDB clinics collection."""
    try:
        db = get_mongodb()
        doc = {
            'id': clinic.id,
            'owner_id': clinic.owner_id if clinic.owner else None,
            'name': clinic.name,
            'city': clinic.city,
            'area': clinic.area,
            'postcode': clinic.postcode,
            'address': clinic.address,
            'lat': clinic.lat,
            'lng': clinic.lng,
            'category': clinic.category,
            'phone': clinic.phone,
            'specialties': clinic.specialties,
            'lead_doctor': clinic.lead_doctor,
            'open_hours': clinic.open_hours,
            'rating': clinic.rating,
            'reviews_count': clinic.reviews_count,
            'emergency_24x7': clinic.emergency_24x7,
            'directions_url': clinic.directions_url,
            'image_url': clinic.image_url,
            'consultation_fee': clinic.consultation_fee,
            'is_verified': clinic.is_verified,
            'created_at': clinic.created_at.isoformat() if clinic.created_at else None,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.clinics.update_one({'id': clinic.id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - Clinic {clinic.id}]: {e}")
        return False


def sync_slot_to_mongo(slot):
    """Synchronize DoctorAvailabilitySlot instance to MongoDB doctor_slots collection."""
    try:
        db = get_mongodb()
        doc = {
            'id': slot.id,
            'doctor_id': slot.doctor_id,
            'day_of_week': slot.day_of_week,
            'date': slot.date.isoformat() if slot.date else None,
            'start_time': slot.start_time,
            'end_time': slot.end_time,
            'slot_duration_minutes': slot.slot_duration_minutes,
            'max_patients': slot.max_patients,
            'is_active': slot.is_active,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.doctor_slots.update_one({'id': slot.id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - Slot {slot.id}]: {e}")
        return False


def sync_booking_to_mongo(booking):
    """
    Synchronizes ClinicBooking to MongoDB appointments collection.
    Validates unique constraint to prevent duplicate slots.
    """
    try:
        db = get_mongodb()
        appointment_date_str = None
        if booking.appointment_date:
            appointment_date_str = booking.appointment_date.isoformat() if hasattr(booking.appointment_date, 'isoformat') else str(booking.appointment_date)
        elif booking.date:
            appointment_date_str = str(booking.date)

        time_slot_str = booking.time_slot or booking.time or ""

        doc = {
            'id': booking.id,
            'patient_name': booking.patient_name,
            'phone': booking.phone,
            'clinic_id': booking.clinic_id,
            'clinic_name': booking.clinic.name if booking.clinic else '',
            'doctor_id': booking.doctor_id if booking.doctor else None,
            'doctor_name': booking.doctor.user.get_full_name() if (booking.doctor and booking.doctor.user) else '',
            'patient_id': booking.patient_id if booking.patient else None,
            'patient_email': booking.patient.email if booking.patient else '',
            'booking_type': booking.booking_type,
            'date': str(booking.date),
            'time': str(booking.time),
            'appointment_date': appointment_date_str,
            'time_slot': time_slot_str,
            'reason': booking.reason,
            'status': booking.status,
            'rescheduled_date': booking.rescheduled_date.isoformat() if booking.rescheduled_date else None,
            'rescheduled_time': booking.rescheduled_time or '',
            'cancellation_reason': booking.cancellation_reason or '',
            'fee': float(booking.fee) if booking.fee is not None else 50.0,
            'payment_status': booking.payment_status,
            'telehealth_room_url': booking.telehealth_room_url or '',
            'created_at': booking.created_at.isoformat() if booking.created_at else None,
            'updated_at': booking.updated_at.isoformat() if booking.updated_at else None,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.appointments.update_one({'id': booking.id}, {'$set': doc}, upsert=True)
        return True, None
    except DuplicateKeyError as e:
        logger.warning(f"[Mongo Duplicate Booking Prevented - Booking {booking.id}]: {e}")
        return False, "This appointment slot is already booked for this doctor or clinic."
    except Exception as e:
        logger.error(f"[Mongo Sync Error - Booking {booking.id}]: {e}")
        return False, str(e)


def sync_dental_record_to_mongo(record):
    """Synchronize DentalRecord (32-teeth odontogram, medical history) to MongoDB."""
    try:
        db = get_mongodb()
        doc = {
            'id': record.id,
            'patient_id': record.patient_id,
            'patient_email': record.patient.email if record.patient else '',
            'blood_group': record.blood_group,
            'allergies': record.allergies,
            'medical_conditions': record.medical_conditions,
            'emergency_contact_name': record.emergency_contact_name,
            'emergency_contact_phone': record.emergency_contact_phone,
            'teeth_chart': record.teeth_chart or {},
            'updated_at': record.updated_at.isoformat() if record.updated_at else datetime.utcnow().isoformat(),
            'synced_at': datetime.utcnow().isoformat()
        }
        db.dental_records.update_one({'patient_id': record.patient_id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - DentalRecord {record.id}]: {e}")
        return False


def sync_clinical_note_to_mongo(note):
    """Synchronize ClinicalNote instance to MongoDB clinical_notes collection."""
    try:
        db = get_mongodb()
        doc = {
            'id': note.id,
            'booking_id': note.booking_id,
            'doctor_id': note.doctor_id,
            'doctor_name': note.doctor.user.get_full_name() if (note.doctor and note.doctor.user) else '',
            'patient_id': note.patient_id if note.patient else (note.booking.patient_id if note.booking else None),
            'patient_name': note.patient.get_full_name() if note.patient else (note.booking.patient_name if note.booking else 'Patient'),
            'chief_complaint': note.chief_complaint,
            'diagnosis': note.diagnosis,
            'clinical_examination': note.clinical_examination,
            'treatment_plan': note.treatment_plan,
            'procedure_performed': note.procedure_performed,
            'follow_up_date': note.follow_up_date.isoformat() if note.follow_up_date else None,
            'created_at': note.created_at.isoformat() if note.created_at else None,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.clinical_notes.update_one({'id': note.id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - ClinicalNote {note.id}]: {e}")
        return False


def sync_prescription_to_mongo(prescription):
    """Synchronize Prescription instance to MongoDB prescriptions collection."""
    try:
        db = get_mongodb()
        doc = {
            'id': prescription.id,
            'booking_id': prescription.booking_id,
            'doctor_id': prescription.doctor_id,
            'doctor_name': prescription.doctor.user.get_full_name() if (prescription.doctor and prescription.doctor.user) else '',
            'patient_id': prescription.patient_id if prescription.patient else (prescription.booking.patient_id if prescription.booking else None),
            'patient_name': prescription.patient.get_full_name() if prescription.patient else (prescription.booking.patient_name if prescription.booking else 'Patient'),
            'prescription_number': prescription.prescription_number,
            'medications': prescription.medications or [],
            'general_advice': prescription.general_advice,
            'doctor_signature_code': prescription.doctor_signature_code,
            'created_at': prescription.created_at.isoformat() if prescription.created_at else None,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.prescriptions.update_one({'id': prescription.id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - Prescription {prescription.id}]: {e}")
        return False


def sync_reminder_to_mongo(reminder):
    """Synchronize OralCareReminder instance to MongoDB reminders collection."""
    try:
        db = get_mongodb()
        doc = {
            'id': reminder.id,
            'user_id': reminder.user_id,
            'user_email': reminder.user.email if reminder.user else '',
            'title': reminder.title,
            'time': reminder.time,
            'frequency': reminder.frequency,
            'is_active': reminder.is_active,
            'created_at': reminder.created_at.isoformat() if reminder.created_at else None,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.reminders.update_one({'id': reminder.id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - Reminder {reminder.id}]: {e}")
        return False


def sync_notification_to_mongo(notification):
    """Synchronize RealtimeNotification instance to MongoDB notifications collection."""
    try:
        db = get_mongodb()
        doc = {
            'id': notification.id,
            'recipient_id': notification.recipient_id,
            'recipient_email': notification.recipient.email if notification.recipient else '',
            'title': notification.title,
            'message': notification.message,
            'notification_type': notification.notification_type,
            'link': notification.link,
            'is_read': notification.is_read,
            'created_at': notification.created_at.isoformat() if notification.created_at else None,
            'synced_at': datetime.utcnow().isoformat()
        }
        db.notifications.update_one({'id': notification.id}, {'$set': doc}, upsert=True)
        return True
    except Exception as e:
        logger.error(f"[Mongo Sync Error - Notification {notification.id}]: {e}")
        return False


# ========================================================
# ISOLATED DATA ACCESS METHODS (PATIENT-WISE & DOCTOR-WISE)
# ========================================================

def query_patient_appointments(patient_id, status_filter=None):
    """
    Returns appointments strictly for a given patient (patient-wise isolation).
    """
    db = get_mongodb()
    query = {'patient_id': patient_id}
    if status_filter:
        query['status'] = status_filter
    cursor = db.appointments.find(query).sort('created_at', DESCENDING)
    return [format_doc_for_api(doc) for doc in cursor]


def query_doctor_appointments(doctor_id, status_filter=None, date_filter=None):
    """
    Returns appointments strictly for a given doctor (doctor-wise isolation).
    """
    db = get_mongodb()
    query = {'doctor_id': doctor_id}
    if status_filter and status_filter.lower() != 'all':
        query['status'] = status_filter
    if date_filter:
        query['appointment_date'] = date_filter
    cursor = db.appointments.find(query).sort('created_at', DESCENDING)
    return [format_doc_for_api(doc) for doc in cursor]


def query_patient_dental_record(patient_id):
    """
    Returns the single isolated dental record for the patient.
    """
    db = get_mongodb()
    doc = db.dental_records.find_one({'patient_id': patient_id})
    return format_doc_for_api(doc)


def query_patient_prescriptions(patient_id):
    """
    Returns all prescriptions issued to a given patient.
    """
    db = get_mongodb()
    cursor = db.prescriptions.find({'patient_id': patient_id}).sort('created_at', DESCENDING)
    return [format_doc_for_api(doc) for doc in cursor]


def query_doctor_prescriptions(doctor_id):
    """
    Returns all prescriptions written by a given doctor.
    """
    db = get_mongodb()
    cursor = db.prescriptions.find({'doctor_id': doctor_id}).sort('created_at', DESCENDING)
    return [format_doc_for_api(doc) for doc in cursor]


def query_booking_clinical_notes(booking_id, doctor_id=None, patient_id=None):
    """
    Returns clinical notes for a booking with doctor or patient access check.
    """
    db = get_mongodb()
    query = {'booking_id': booking_id}
    if doctor_id:
        query['doctor_id'] = doctor_id
    elif patient_id:
        query['patient_id'] = patient_id
    cursor = db.clinical_notes.find(query).sort('created_at', DESCENDING)
    return [format_doc_for_api(doc) for doc in cursor]


def query_user_reminders(user_id):
    """
    Returns active and configured oral care reminders for a user.
    """
    db = get_mongodb()
    cursor = db.reminders.find({'user_id': user_id}).sort('time', ASCENDING)
    return [format_doc_for_api(doc) for doc in cursor]


def query_user_notifications(user_id, limit=30):
    """
    Returns real-time notifications for a user.
    """
    db = get_mongodb()
    cursor = db.notifications.find({'recipient_id': user_id}).sort('created_at', DESCENDING).limit(limit)
    return [format_doc_for_api(doc) for doc in cursor]


# ========================================================
# DUPLICATE BOOKING PREVENTION AT MONGODB LEVEL
# ========================================================

def validate_and_reserve_mongo_slot(doctor_id, appointment_date, time_slot, clinic_id=None, exclude_booking_id=None):
    """
    Validates against the MongoDB active appointments collection to guarantee no duplicate booking exists.
    Returns (is_available: bool, conflict_details: str or None)
    """
    db = get_mongodb()
    if not appointment_date or not time_slot:
        return True, None

    date_str = str(appointment_date)
    slot_str = str(time_slot).strip()

    # Query for active booking on doctor
    query = {
        'doctor_id': doctor_id,
        'appointment_date': date_str,
        'time_slot': slot_str,
        'status': {'$nin': ['Cancelled', 'Rejected']}
    }
    if exclude_booking_id:
        query['id'] = {'$ne': exclude_booking_id}

    existing = db.appointments.find_one(query)
    if existing:
        return False, f"Slot {slot_str} on {date_str} is already reserved with this doctor in MongoDB."

    return True, None


# ========================================================
# SYSTEM STATISTICS & REPOSITORY HEALTH
# ========================================================

def get_mongodb_stats():
    """
    Returns collection counts and system status for admin telemetry and verification.
    """
    try:
        db = get_mongodb()
        client = get_mongo_client()
        info = client.server_info()
        return {
            'status': 'connected',
            'server_version': info.get('version', 'unknown'),
            'database_name': db.name,
            'collections': {
                'users': db.users.count_documents({}),
                'doctors': db.doctors.count_documents({}),
                'clinics': db.clinics.count_documents({}),
                'doctor_slots': db.doctor_slots.count_documents({}),
                'appointments': db.appointments.count_documents({}),
                'dental_records': db.dental_records.count_documents({}),
                'clinical_notes': db.clinical_notes.count_documents({}),
                'prescriptions': db.prescriptions.count_documents({}),
                'reminders': db.reminders.count_documents({}),
                'notifications': db.notifications.count_documents({})
            }
        }
    except Exception as e:
        return {
            'status': 'error',
            'error': str(e)
        }
