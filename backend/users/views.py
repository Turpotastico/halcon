from rest_framework import viewsets
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import Usuario, Rol
from .serializers import UsuarioSerializer, RolSerializer


class RolViewSet(viewsets.ModelViewSet):
    queryset = Rol.objects.all()
    serializer_class = RolSerializer
    permission_classes = [IsAuthenticated]

class UsuarioViewSet(viewsets.ModelViewSet):
    queryset = Usuario.objects.all()
    serializer_class = UsuarioSerializer
    permission_classes = [IsAuthenticated]

class MiPerfilView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        # request.user contiene al usuario detectado por el token
        serializer = UsuarioSerializer(request.user)
        return Response(serializer.data)