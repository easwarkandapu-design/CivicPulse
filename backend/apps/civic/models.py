import uuid
from django.conf import settings
from django.db import models
class Workspace(models.Model):
    name=models.CharField(max_length=80,unique=True); code=models.SlugField(unique=True); is_active=models.BooleanField(default=True)
    def __str__(self): return self.name
class Department(models.Model):
    name=models.CharField(max_length=100); workspace=models.ForeignKey(Workspace,on_delete=models.CASCADE,related_name='departments'); description=models.TextField(blank=True); is_active=models.BooleanField(default=True)
    class Meta: unique_together=('name','workspace')
    def __str__(self): return f'{self.name} · {self.workspace.name}'
class Complaint(models.Model):
    class Category(models.TextChoices): ROAD='ROAD','Road damage'; WATER='WATER','Water supply'; WASTE='WASTE','Garbage collection'; DRAINAGE='DRAINAGE','Drainage'; LIGHT='LIGHT','Streetlight'; OTHER='OTHER','Other'
    class Status(models.TextChoices): PENDING='PENDING','Pending'; IN_PROGRESS='IN_PROGRESS','In progress'; RESOLVED='RESOLVED','Resolved'; REJECTED='REJECTED','Rejected'
    class Priority(models.TextChoices): LOW='LOW','Low'; MEDIUM='MEDIUM','Medium'; HIGH='HIGH','High'; URGENT='URGENT','Urgent'
    id=models.UUIDField(primary_key=True,default=uuid.uuid4,editable=False)
    ticket_id=models.CharField(max_length=14,unique=True,editable=False)
    title=models.CharField(max_length=160); description=models.TextField(); category=models.CharField(max_length=12,choices=Category.choices)
    status=models.CharField(max_length=15,choices=Status.choices,default=Status.PENDING); priority=models.CharField(max_length=8,choices=Priority.choices,default=Priority.MEDIUM)
    workspace=models.ForeignKey(Workspace,on_delete=models.PROTECT,related_name='complaints'); department=models.ForeignKey(Department,null=True,blank=True,on_delete=models.SET_NULL,related_name='complaints')
    citizen=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name='complaints'); assigned_to=models.ForeignKey(settings.AUTH_USER_MODEL,null=True,blank=True,on_delete=models.SET_NULL,related_name='assigned_complaints')
    address=models.CharField(max_length=255); landmark=models.CharField(max_length=160,blank=True); latitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True); longitude=models.DecimalField(max_digits=9,decimal_places=6,null=True,blank=True)
    image=models.ImageField(upload_to='complaints/%Y/%m/',null=True,blank=True); created_at=models.DateTimeField(auto_now_add=True); updated_at=models.DateTimeField(auto_now=True); resolved_at=models.DateTimeField(null=True,blank=True)
    def save(self,*args,**kwargs):
        if not self.ticket_id: self.ticket_id='CC-'+uuid.uuid4().hex[:8].upper()
        super().save(*args,**kwargs)
    class Meta: ordering=['-created_at']; indexes=[models.Index(fields=['status','workspace']),models.Index(fields=['category','created_at'])]
    def __str__(self): return f'{self.ticket_id} · {self.title}'
class ComplaintUpdate(models.Model):
    complaint=models.ForeignKey(Complaint,on_delete=models.CASCADE,related_name='updates'); actor=models.ForeignKey(settings.AUTH_USER_MODEL,null=True,on_delete=models.SET_NULL); old_status=models.CharField(max_length=15,blank=True); new_status=models.CharField(max_length=15); note=models.TextField(blank=True); created_at=models.DateTimeField(auto_now_add=True)
    class Meta: ordering=['-created_at']
class Notification(models.Model):
    user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name='notifications'); complaint=models.ForeignKey(Complaint,null=True,blank=True,on_delete=models.CASCADE); title=models.CharField(max_length=160); message=models.TextField(); is_read=models.BooleanField(default=False); created_at=models.DateTimeField(auto_now_add=True)
    class Meta: ordering=['-created_at']
