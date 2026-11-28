from rest_framework import generics, permissions
from rest_framework.response import Response
from .serializers import RegisterSerializer, UserSerializer
class RegisterView(generics.CreateAPIView):
    serializer_class=RegisterSerializer; permission_classes=[permissions.AllowAny]
class MeView(generics.RetrieveUpdateAPIView):
    serializer_class=UserSerializer; http_method_names=['get','patch','head','options']
    def get_object(self): return self.request.user
