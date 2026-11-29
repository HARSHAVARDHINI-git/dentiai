from django.urls import path
from . import views

urlpatterns = [
    # 1. Authentication & Profile
    path('auth/register/', views.register_user, name='register'),
    path('auth/register-doctor/', views.register_doctor, name='register_doctor'),
    path('auth/login/', views.login_user, name='login'),
    path('auth/guest/', views.guest_login, name='guest_login'),
    path('auth/logout/', views.logout_user, name='logout'),
    path('auth/forgot-password/', views.forgot_password, name='forgot_password'),
    path('auth/me/', views.get_current_user, name='current_user'),
    path('auth/profile/', views.update_profile, name='update_profile'),
    path('auth/switch-role/', views.switch_user_role, name='switch_role'),
    path('auth/purge-data/', views.purge_user_data, name='purge_data'),

    # 2. AI Chatbot & Status
    path('status/', views.api_status_view, name='api_status'),
    path('status', views.api_status_view),
    path('chat/', views.chat_message_view, name='chat_message'),
    path('chat', views.chat_message_view),
    path('chat/history/', views.chat_history_view, name='chat_history'),
    path('chat/history', views.chat_history_view),
    path('chat/rate/<int:message_id>/', views.rate_chat_message, name='rate_message'),

    # 3. Curriculum, Lessons & Quizzes
    path('lessons/', views.LessonListView.as_view(), name='lessons_list'),
    path('lessons/<slug:slug>/', views.LessonDetailView.as_view(), name='lesson_detail'),
    path('lessons/<slug:slug>/complete/', views.complete_lesson_view, name='complete_lesson'),
    path('quizzes/', views.QuizListView.as_view(), name='quiz_list'),
    path('quizzes/<int:pk>/', views.QuizDetailView.as_view(), name='quiz_detail'),
    path('quizzes/<int:pk>/submit/', views.submit_quiz_view, name='submit_quiz'),
    path('glossary/', views.DentalGlossaryListView.as_view(), name='glossary_list'),

    # 4. Patient Care, Routine & Appointments
    path('routine/', views.daily_routine_view, name='daily_routine'),
    path('appointments/notes/', views.appointment_notes_view, name='appointment_notes'),
    path('reminders/', views.OralCareReminderListCreateView.as_view(), name='reminders_list_create'),
    path('reminders/<int:pk>/', views.OralCareReminderDetailView.as_view(), name='reminder_detail'),

    # 5. Saved Resources / Bookmarks
    path('bookmarks/', views.saved_resources_view, name='saved_resources'),

    # 6. Feedback
    path('feedback/', views.FeedbackListCreateView.as_view(), name='feedback_list_create'),

    # 7. Clinics & Appointments Booking
    path('clinics/', views.ClinicListView.as_view(), name='clinic_list'),
    path('clinics/book/', views.book_clinic_appointment, name='book_appointment'),

    # 8. Public Doctor Directory & Live Slots
    path('doctors/', views.public_doctors_list, name='public_doctors_list'),
    path('doctors/<int:doctor_id>/', views.public_doctor_detail, name='public_doctor_detail'),
    path('doctors/<int:doctor_id>/slots/', views.public_doctor_slots, name='public_doctor_slots'),

    # 9. Doctor Dashboard & Clinical Practice
    path('doctor/profile/', views.doctor_profile_view, name='doctor_profile'),
    path('doctor/overview/', views.doctor_dashboard_overview, name='doctor_dashboard_overview'),
    path('doctor/appointments/', views.doctor_appointments_list, name='doctor_appointments_list'),
    path('doctor/appointments/<int:booking_id>/action/', views.doctor_appointment_action, name='doctor_appointment_action'),
    path('doctor/appointments/offline/', views.create_offline_booking, name='create_offline_booking'),
    path('doctor/slots/', views.doctor_slots_view, name='doctor_slots_view'),
    path('doctor/slots/<int:slot_id>/', views.doctor_slot_detail_view, name='doctor_slot_detail_view'),
    path('doctor/slots/bulk/', views.doctor_bulk_slots_view, name='doctor_bulk_slots_view'),
    path('doctor/patients/', views.doctor_patients_list, name='doctor_patients_list'),
    path('doctor/patients/<int:patient_id>/record/', views.patient_dental_record_view, name='patient_dental_record_view'),
    path('doctor/appointments/<int:booking_id>/notes/', views.clinical_notes_view, name='clinical_notes_view'),
    path('doctor/appointments/<int:booking_id>/prescription/', views.prescriptions_view, name='prescriptions_view'),
    path('doctor/analytics/', views.doctor_analytics_view, name='doctor_analytics_view'),

    # 10. Patient Consultations & Digital Records
    path('patient/appointments/', views.patient_appointments_list, name='patient_appointments_list'),
    path('patient/appointments/<int:booking_id>/cancel/', views.patient_cancel_appointment, name='patient_cancel_appointment'),
    path('patient/prescriptions/', views.patient_prescriptions_list, name='patient_prescriptions_list'),
    path('patient/dental-record/', views.patient_own_dental_record, name='patient_own_dental_record'),

    # 11. Real-Time Consultation Chat & Notifications
    path('appointments/<int:booking_id>/messages/', views.appointment_messages_view, name='appointment_messages'),
    path('notifications/', views.user_notifications_view, name='user_notifications'),
    path('notifications/mark-read/', views.mark_notifications_read, name='mark_notifications_read'),

    # 12. Authorized Administration Portal
    path('admin/overview/', views.admin_overview_stats, name='admin_overview'),
    path('admin/users/', views.admin_users_list, name='admin_users'),
    path('admin/users/<int:user_id>/toggle-status/', views.admin_toggle_user_status, name='admin_toggle_user_status'),
    path('admin/feedback/', views.admin_feedback_list, name='admin_feedback'),
    path('admin/bookings/', views.admin_bookings_list, name='admin_bookings'),
    path('admin/bookings/<int:booking_id>/confirm/', views.admin_confirm_booking, name='admin_confirm_booking'),
    path('admin/doctors/', views.admin_doctors_list, name='admin_doctors_list'),
    path('admin/doctors/<int:doctor_id>/verify/', views.admin_verify_doctor, name='admin_verify_doctor'),
    path('admin/realtime-monitor/', views.admin_realtime_monitor, name='admin_realtime_monitor'),

    # 13. MongoDB Atlas Telemetry & Health
    path('mongodb/status/', views.mongodb_status_view, name='mongodb_status'),
]
