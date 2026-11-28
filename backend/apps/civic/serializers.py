from rest_framework import serializers
from .models import Complaint, ComplaintUpdate, Department, Workspace, Notification
class WorkspaceSerializer(serializers.ModelSerializer):
    class Meta: model=Workspace; fields='__all__'
class DepartmentSerializer(serializers.ModelSerializer):
    workspace_name=serializers.CharField(source='workspace.name',read_only=True)
    class Meta: model=Department; fields=['id','name','workspace','workspace_name','description','is_active']
class ComplaintUpdateSerializer(serializers.ModelSerializer):
    actor_name=serializers.CharField(source='actor.get_full_name',read_only=True)
    class Meta: model=ComplaintUpdate; fields=['id','actor_name','old_status','new_status','note','created_at']
class ComplaintSerializer(serializers.ModelSerializer):
    citizen_name=serializers.CharField(source='citizen.get_full_name',read_only=True); department_name=serializers.CharField(source='department.name',read_only=True); updates=ComplaintUpdateSerializer(many=True,read_only=True)
    class Meta:
        model=Complaint; fields=['id','ticket_id','title','description','category','status','priority','workspace','department','department_name','citizen','citizen_name','assigned_to','address','landmark','latitude','longitude','image','created_at','updated_at','resolved_at','updates']; read_only_fields=['id','ticket_id','citizen','assigned_to','created_at','updated_at','resolved_at']
    def validate_department(self,value):
        workspace=self.initial_data.get('workspace')
        if value and workspace and str(value.workspace_id)!=str(workspace): raise serializers.ValidationError('Department must belong to the selected workspace.')
        return value
class NotificationSerializer(serializers.ModelSerializer):
    class Meta: model=Notification; fields=['id','complaint','title','message','is_read','created_at']
