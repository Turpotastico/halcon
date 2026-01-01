from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Mesa
from .serializers import MesaSerializer

# Importa tu permiso nuevo
from .permissions import IsSuperOrAdmin

class MesaViewSet(viewsets.ModelViewSet):
    queryset = Mesa.objects.all().order_by('codigo')
    serializer_class = MesaSerializer
    
    def get_permissions(self):
        # 1. Acciones CRÍTICAS (Solo para Admins):
        # Crear mesas nuevas (create) o borrarlas (destroy)
        if self.action in ['create', 'destroy']:
            permission_classes = [IsSuperOrAdmin]

        # 2. Acciones DE TRABAJO (Para Mozos y Admins):
        # Ver mesas y ACTUALIZAR SU ESTADO (update, partial_update)
        else:
            permission_classes = [IsAuthenticated]
            
        return [permission() for permission in permission_classes]