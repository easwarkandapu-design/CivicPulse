from rest_framework import serializers
from .models import User
class UserSerializer(serializers.ModelSerializer):
    workspace_name=serializers.CharField(source='workspace.name',read_only=True)
    class Meta:
        model=User; fields=['id','username','email','first_name','last_name','phone','role','workspace','workspace_name']; read_only_fields=['id','role']
class RegisterSerializer(serializers.ModelSerializer):
    password=serializers.CharField(write_only=True,min_length=8)
    class Meta:
        model=User; fields=['username','email','first_name','last_name','phone','password']
    def create(self,validated_data): return User.objects.create_user(**validated_data)
