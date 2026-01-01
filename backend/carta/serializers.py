from rest_framework import serializers
from .models import Producto, Orden, DetalleOrden, ItemEliminado, CajaSesion, Pago, Egreso
class ProductoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Producto
        fields = '__all__'

class DetalleOrdenSerializer(serializers.ModelSerializer):
    producto_nombre = serializers.CharField(source='producto.nombre', read_only=True)
    producto_categoria = serializers.CharField(source='producto.categoria', read_only=True)
    fecha = serializers.DateTimeField(source='orden.fecha_creacion', read_only=True)
    mozo_nombre = serializers.ReadOnlyField(source='orden.usuario.username')
    mesa_codigo = serializers.ReadOnlyField(source='orden.mesa.codigo')
    hora_pedido = serializers.DateTimeField(
        source='orden.fecha_creacion', 
        format="%H:%M", 
        read_only=True
    )
    
    class Meta:
        model = DetalleOrden
        fields = '__all__'

class OrdenSerializer(serializers.ModelSerializer):
    mesa_codigo = serializers.CharField(source='mesa.codigo', read_only=True)
    detalles = DetalleOrdenSerializer(many=True, read_only=True)
    usuario_creador = serializers.PrimaryKeyRelatedField(source='usuario.id', read_only=True)
    nombre_mozo = serializers.SerializerMethodField()

    class Meta:
        model = Orden
        fields = '__all__'
        read_only_fields = ('usuario', 'fecha_creacion')

    def get_nombre_mozo(self, obj):
        if obj.usuario:
            return obj.usuario.nombres or obj.usuario.email
        return "Sin Asignar"
class ItemEliminadoSerializer(serializers.ModelSerializer):
    class Meta:
        model = ItemEliminado
        fields = '__all__'

class CajaSesionSerializer(serializers.ModelSerializer):
    usuario_nombre = serializers.CharField(source='usuario.first_name', read_only=True)
    
    class Meta:
        model = CajaSesion
        fields = '__all__'
        read_only_fields = ('usuario',)

    def get_usuario_nombre(self, obj):
        # 1. Intenta obtener 'nombres' (Tu modelo personalizado)
        if hasattr(obj.usuario, 'nombres') and obj.usuario.nombres:
            return obj.usuario.nombres
        
        # 2. Si falla, intenta 'first_name' (Modelo estándar Django)
        if hasattr(obj.usuario, 'first_name') and obj.usuario.first_name:
            return obj.usuario.first_name
            
        # 3. Si todo falla, devuelve el 'username' (Login)
        return obj.usuario.username

class PagoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Pago
        fields = '__all__'
        read_only_fields = ('caja', 'fecha')
        extra_kwargs = {
            'caja_sesion': {'required': False, 'allow_null': True}
        }

class EgresoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Egreso
        fields = '__all__'