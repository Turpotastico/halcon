from rest_framework import viewsets, permissions, serializers
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Sum
from django.utils import timezone

from .models import Producto, Orden, DetalleOrden, ItemEliminado, CajaSesion, Pago, Egreso
from .serializers import ProductoSerializer, OrdenSerializer, DetalleOrdenSerializer, ItemEliminadoSerializer, CajaSesionSerializer, PagoSerializer, EgresoSerializer
class ProductoViewSet(viewsets.ModelViewSet):
    queryset = Producto.objects.all()
    serializer_class = ProductoSerializer

class OrdenViewSet(viewsets.ModelViewSet):
    # 1. Queryset base para el Router
    queryset = Orden.objects.all().order_by('-fecha_creacion')
    serializer_class = OrdenSerializer

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    # 2. Filtro Manual para la Orden (Mesa y Estado)
    def get_queryset(self):
        queryset = Orden.objects.all()
        
        # Capturamos parametros
        mesa_id = self.request.query_params.get('mesa')
        estado = self.request.query_params.get('estado')

        if mesa_id:
            queryset = queryset.filter(mesa=mesa_id)
        
        if estado:
            queryset = queryset.filter(estado=estado)
            
        return queryset

class DetalleOrdenViewSet(viewsets.ModelViewSet):
    queryset = DetalleOrden.objects.all()
    serializer_class = DetalleOrdenSerializer

    def get_queryset(self):
        queryset = DetalleOrden.objects.all()
        orden_id = self.request.query_params.get('orden')
        if orden_id:
            queryset = queryset.filter(orden=orden_id)
        return queryset

    # --- FUNCIÓN MÁGICA PARA RECALCULAR TOTALES ---
    def recalcular_total(self, orden):
        # Sumamos el precio de todos los detalles que quedaron vivos
        nuevo_total = orden.detalles.aggregate(total=Sum('subtotal'))['total'] or 0
        orden.total = nuevo_total
        orden.save()

    # 1. Al CREAR un plato, recalculamos la cuenta
    def perform_create(self, serializer):
        instance = serializer.save()
        self.recalcular_total(instance.orden)

    # 2. Al EDITAR un plato, recalculamos
    def perform_update(self, serializer):
        instance = serializer.save()
        self.recalcular_total(instance.orden)

    # 3. Al ELIMINAR un plato, recalculamos
    def perform_destroy(self, instance):
        orden = instance.orden   # Guardamos la orden antes de borrar el plato
        instance.delete()        # Borramos el plato
        self.recalcular_total(orden) # Recalculamos la cuenta con lo que queda

class ItemEliminadoViewSet(viewsets.ModelViewSet):
    queryset = ItemEliminado.objects.all().order_by('-fecha_eliminacion')
    serializer_class = ItemEliminadoSerializer

class CajaSesionViewSet(viewsets.ModelViewSet):
    queryset = CajaSesion.objects.all().order_by('-fecha_apertura')
    serializer_class = CajaSesionSerializer

    def perform_create(self, serializer):
        serializer.save(usuario=self.request.user)

    def perform_update(self, serializer):
        # Obtenemos los datos que envía el frontend (el monto_final_real y estado='CERRADA')
        validated_data = serializer.validated_data
        
        # Si están cerrando la caja...
        if validated_data.get('estado') == 'CERRADA':
            instance = serializer.instance # La sesión actual antes de guardar
            
            # 1. Sumar todo el dinero que entró en EFECTIVO
            # (El dinero en Yape/Tarjeta va al banco, no suma en el cajón físico)
            total_ingresos = instance.ingresos.filter(metodo_pago='EFECTIVO').aggregate(total=Sum('monto'))['total'] or 0
            
            # 2. Sumar todos los egresos (salidas de dinero)
            total_egresos = instance.egresos.aggregate(total=Sum('monto'))['total'] or 0
            
            # 3. Calcular cuánto DEBERÍA haber (Sistema)
            monto_inicial = instance.monto_inicial
            monto_sistema = monto_inicial + total_ingresos - total_egresos
            
            # 4. Obtener cuánto contó el cajero (Real)
            monto_real = validated_data.get('monto_final_real', 0)
            
            # 5. Calcular la diferencia (Real - Sistema)
            # Si sale negativo (-10), falta dinero. Si sale positivo (+10), sobra.
            diferencia = monto_real - monto_sistema
            
            # 6. Guardar todo calculado
            serializer.save(
                fecha_cierre=timezone.now(),
                monto_final_sistema=monto_sistema,
                diferencia=diferencia
            )
        else:
            # Si es solo una edición normal, guardar sin calcular
            serializer.save()

    @action(detail=False, methods=['get'])
    def activa(self, request):
        usuario = request.user
        sesion = CajaSesion.objects.filter(usuario=usuario, estado='ABIERTA').first()
        if sesion:
            serializer = self.get_serializer(sesion)
            return Response(serializer.data)
        return Response(None)

class PagoViewSet(viewsets.ModelViewSet):
    queryset = Pago.objects.all().order_by('-fecha')
    serializer_class = PagoSerializer
    permission_classes = [permissions.IsAuthenticated]

    # ESTA FUNCIÓN ES LA QUE INYECTA LOS DATOS QUE FALTAN
    def perform_create(self, serializer):
        # 1. Busca la caja abierta
        caja_abierta = CajaSesion.objects.filter(estado='ABIERTA').last()
        
        if not caja_abierta:
            raise serializers.ValidationError({"caja": "No existe una caja abierta."})
            
        # 2. CORRECCIÓN: Usar el nombre de campo correcto 'caja_sesion'
        serializer.save(caja_sesion=caja_abierta)
class EgresoViewSet(viewsets.ModelViewSet):
    queryset = Egreso.objects.all().order_by('-fecha')
    serializer_class = EgresoSerializer