
from django.contrib import admin
from django.urls import path, include
from django.http import JsonResponse
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from apps.accounts.views import RegisterView, MeView
from apps.civic.views import (
    ComplaintViewSet,
    DepartmentViewSet,
    WorkspaceViewSet,
    NotificationViewSet,
)

router = DefaultRouter()

router.register('complaints', ComplaintViewSet, basename='complaint')
router.register('departments', DepartmentViewSet, basename='department')
router.register('workspaces', WorkspaceViewSet, basename='workspace')
router.register('notifications', NotificationViewSet, basename='notification')


def home(request):
    return JsonResponse({
        "message": "Welcome to CivicPulse API",
        "status": "running",
        "endpoints": {
            "admin": "/admin/",
            "api": "/api/",
            "register": "/api/auth/register/",
            "login": "/api/auth/login/",
            "profile": "/api/auth/me/"
        }
    })


urlpatterns = [
    path('', home, name='home'),
    path('admin/', admin.site.urls),

    path('api/auth/register/', RegisterView.as_view()),
    path('api/auth/login/', TokenObtainPairView.as_view()),
    path('api/auth/refresh/', TokenRefreshView.as_view()),
    path('api/auth/me/', MeView.as_view()),

    path('api/', include(router.urls)),
]
