from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (
    User, ChatSession, ChatMessage, Lesson, UserLessonProgress,
    Quiz, QuizQuestion, QuizAttempt, Feedback, OralCareReminder,
    DailyRoutineLog, AppointmentPreparation, SavedResource,
    ClinicMetadata, ClinicBooking, DentalGlossaryItem
)

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ('email', 'first_name', 'last_name', 'role', 'is_active', 'date_joined')
    list_filter = ('role', 'is_active', 'is_staff')
    search_fields = ('email', 'first_name', 'last_name')
    ordering = ('email',)
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal Info', {'fields': ('first_name', 'last_name', 'avatar', 'phone', 'role')}),
        ('Academic & Health', {'fields': ('level', 'xp', 'streak_days', 'health_score')}),
        ('Preferences', {'fields': ('preferred_language', 'font_size', 'high_contrast', 'reduced_motion', 'is_guest')}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
        ('Important dates', {'fields': ('last_login', 'date_joined')}),
    )

@admin.register(Lesson)
class LessonAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'level', 'duration', 'xp_reward', 'is_active')
    list_filter = ('category', 'level', 'is_active')
    search_fields = ('title', 'summary')
    prepopulated_fields = {'slug': ('title',)}

@admin.register(Quiz)
class QuizAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'difficulty')
    list_filter = ('difficulty', 'category')

@admin.register(QuizQuestion)
class QuizQuestionAdmin(admin.ModelAdmin):
    list_display = ('question_text', 'quiz', 'correct_answer_index')
    search_fields = ('question_text',)

@admin.register(Feedback)
class FeedbackAdmin(admin.ModelAdmin):
    list_display = ('name', 'email', 'category', 'rating', 'feedback_type', 'status', 'created_at')
    list_filter = ('category', 'rating', 'status', 'feedback_type')
    search_fields = ('name', 'email', 'comments')

@admin.register(ClinicMetadata)
class ClinicMetadataAdmin(admin.ModelAdmin):
    list_display = ('name', 'city', 'category', 'rating', 'emergency_24x7', 'phone')
    list_filter = ('city', 'category', 'emergency_24x7')
    search_fields = ('name', 'city', 'address')

@admin.register(ClinicBooking)
class ClinicBookingAdmin(admin.ModelAdmin):
    list_display = ('patient_name', 'clinic', 'date', 'time', 'status', 'created_at')
    list_filter = ('status',)
    search_fields = ('patient_name', 'phone')

@admin.register(DentalGlossaryItem)
class DentalGlossaryItemAdmin(admin.ModelAdmin):
    list_display = ('term', 'category', 'phonetic')
    search_fields = ('term', 'definition')

admin.site.register(ChatSession)
admin.site.register(ChatMessage)
admin.site.register(UserLessonProgress)
admin.site.register(QuizAttempt)
admin.site.register(OralCareReminder)
admin.site.register(DailyRoutineLog)
admin.site.register(AppointmentPreparation)
admin.site.register(SavedResource)
