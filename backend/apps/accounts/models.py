from django.contrib.auth.models import AbstractUser
from django.db import models
class User(AbstractUser):
    class Role(models.TextChoices): CITIZEN='CITIZEN','Citizen'; STAFF='STAFF','Department staff'; ADMIN='ADMIN','Administrator'
    role=models.CharField(max_length=12,choices=Role.choices,default=Role.CITIZEN)
    phone=models.CharField(max_length=20,blank=True)
    workspace=models.ForeignKey('civic.Workspace',null=True,blank=True,on_delete=models.SET_NULL,related_name='users')
    department=models.ForeignKey('civic.Department',null=True,blank=True,on_delete=models.SET_NULL,related_name='staff_members')
