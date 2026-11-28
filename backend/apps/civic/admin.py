from django.contrib import admin
from .models import Workspace,Department,Complaint,ComplaintUpdate,Notification
admin.site.register([Workspace,Department,Complaint,ComplaintUpdate,Notification])
