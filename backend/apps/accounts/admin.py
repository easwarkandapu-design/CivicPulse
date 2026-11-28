from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User
@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets=UserAdmin.fieldsets+(('CivicPulse profile',{'fields':('role','phone','workspace','department')}),)
    list_display=('username','email','role','workspace','department','is_active')
