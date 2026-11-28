from rest_framework.permissions import BasePermission, SAFE_METHODS
class ComplaintAccess(BasePermission):
    def has_object_permission(self,request,view,obj):
        user=request.user
        if user.is_superuser or user.role=='ADMIN': return True
        if request.method in SAFE_METHODS: return obj.citizen_id==user.id or (user.role=='STAFF' and obj.department_id==user.department_id)
        return user.role=='STAFF' and obj.department_id==user.department_id
