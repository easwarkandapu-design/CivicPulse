from django.utils import timezone
from django.db.models import Q
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Complaint, ComplaintUpdate, Department, Workspace, Notification
from .serializers import ComplaintSerializer, DepartmentSerializer, WorkspaceSerializer, NotificationSerializer
from .permissions import ComplaintAccess
class IsAdminOrReadOnly(permissions.BasePermission):
    def has_permission(self,request,view): return request.user.is_authenticated and (request.method in permissions.SAFE_METHODS or request.user.role=='ADMIN' or request.user.is_superuser)
class WorkspaceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset=Workspace.objects.filter(is_active=True); serializer_class=WorkspaceSerializer; permission_classes=[permissions.AllowAny]
class DepartmentViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class=DepartmentSerializer; permission_classes=[permissions.IsAuthenticated]; filterset_fields=['workspace']
    def get_queryset(self): return Department.objects.filter(is_active=True)
class ComplaintViewSet(viewsets.ModelViewSet):
    serializer_class=ComplaintSerializer; permission_classes=[permissions.IsAuthenticated,ComplaintAccess]; filterset_fields=['status','category','priority','workspace','department']; search_fields=['ticket_id','title','description','address']; ordering_fields=['created_at','updated_at','priority']
    def get_queryset(self):
        u=self.request.user; qs=Complaint.objects.select_related('citizen','workspace','department','assigned_to').prefetch_related('updates')
        if u.is_superuser or u.role=='ADMIN': return qs
        if u.role=='STAFF': return qs.filter(department=u.department)
        return qs.filter(citizen=u)
    def perform_create(self,serializer):
        complaint=serializer.save(citizen=self.request.user)
        ComplaintUpdate.objects.create(complaint=complaint,actor=self.request.user,new_status=complaint.status,note='Complaint submitted')
    def perform_update(self,serializer):
        instance=self.get_object(); old=instance.status; user=self.request.user
        if user.role not in ('ADMIN','STAFF') and not user.is_superuser:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Citizens cannot modify a submitted complaint.')
        if user.role=='STAFF' and instance.department_id!=user.department_id:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('You can only update issues assigned to your department.')
        complaint=serializer.save()
        if complaint.status!=old:
            if complaint.status=='RESOLVED': complaint.resolved_at=timezone.now(); complaint.save(update_fields=['resolved_at'])
            ComplaintUpdate.objects.create(complaint=complaint,actor=user,old_status=old,new_status=complaint.status,note=self.request.data.get('note',''))
            Notification.objects.create(user=complaint.citizen,complaint=complaint,title='Complaint status updated',message=f'{complaint.ticket_id} is now {complaint.get_status_display()}.')
    @action(detail=True,methods=['post'],permission_classes=[permissions.IsAuthenticated])
    def assign(self,request,pk=None):
        if request.user.role!='ADMIN' and not request.user.is_superuser: return Response({'detail':'Administrator access required.'},status=403)
        complaint=self.get_object(); department_id=request.data.get('department'); staff_id=request.data.get('assigned_to')
        from .models import Department
        from apps.accounts.models import User
        try: department=Department.objects.get(pk=department_id,workspace=complaint.workspace)
        except Department.DoesNotExist: return Response({'detail':'Choose a department in this complaint workspace.'},status=400)
        complaint.department=department
        if staff_id:
            try: complaint.assigned_to=User.objects.get(pk=staff_id,role='STAFF',department=department)
            except User.DoesNotExist: return Response({'detail':'Staff member must belong to the selected department.'},status=400)
        complaint.save(); return Response(self.get_serializer(complaint).data)
class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class=NotificationSerializer; permission_classes=[permissions.IsAuthenticated]
    def get_queryset(self): return Notification.objects.filter(user=self.request.user)
    @action(detail=True,methods=['post'])
    def mark_read(self,request,pk=None):
        item=self.get_object(); item.is_read=True; item.save(update_fields=['is_read']); return Response({'ok':True})
