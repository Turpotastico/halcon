from django.db import models
from mesas.models import Mesa
from users.models import Usuario
from django.conf import settings
from django.contrib.auth.models import User

class Producto(models.Model):
    codigo = models.CharField(max_length=20, unique=True, blank=True, null=True)
    nombre = models.CharField(max_length=100)
    descripcion = models.TextField(blank=True, null=True)
    precio = models.DecimalField(max_digits=10, decimal_places=2)
    categoria = models.CharField(max_length=100)
    ubicacion = models.CharField(max_length=50)
    activo = models.BooleanField(default=True)
    
    def save(self, *args, **kwargs):
        es_nuevo = self.pk is None
        super().save(*args, **kwargs)

        if es_nuevo and not self.codigo:
            self.codigo = f"P-{self.id:04d}"
            self.save(update_fields=['codigo'])

    def __str__(self):
        return f"{self.nombre} (S/ {self.precio})"

class Orden(models.Model):
    ESTADOS_ORDEN = [
        ('PENDIENTE', 'Pendiente'),
        ('EN_PROCESO', 'En Proceso'),
        ('LISTO', 'Listo'),
        ('ENTREGADO', 'Entregado'),
        ('PAGADO', 'Pagado'),
    ]

    mesa = models.ForeignKey(Mesa, on_delete=models.CASCADE, related_name='ordenes')
    usuario = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.PROTECT, 
        null=True, 
        blank=True, 
        related_name='ordenes_creadas' 
    )
    mesero = models.ForeignKey(
        Usuario, 
        on_delete=models.SET_NULL, 
        null=True, 
        related_name='ordenes_asignadas'
    )
    fecha_creacion = models.DateTimeField(auto_now_add=True)
    estado = models.CharField(max_length=20, choices=ESTADOS_ORDEN, default='PENDIENTE')
    total = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    cliente = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return f"Orden {self.id} - Mesa {self.mesa}"

class DetalleOrden(models.Model):
    orden = models.ForeignKey(Orden, on_delete=models.CASCADE, related_name='detalles')
    orden_check = models.CharField(max_length=5, default='NO')
    producto = models.ForeignKey(Producto, on_delete=models.PROTECT)
    cantidad = models.IntegerField(default=1)
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2)
    subtotal = models.DecimalField(max_digits=10, decimal_places=2)
    nota = models.CharField(max_length=100, blank=True, null=True)
    estado = models.CharField(max_length=20, default='EN ESPERA', blank=True, null=True)

    def save(self, *args, **kwargs):
        self.subtotal = self.cantidad * self.precio_unitario
        super().save(*args, **kwargs)

class ItemEliminado(models.Model):
    # Guardamos datos básicos como texto para que perduren aunque se borre el producto original
    orden_id = models.IntegerField() 
    fecha_eliminacion = models.DateTimeField(auto_now_add=True)
    mozo = models.CharField(max_length=100, default='---')
    mesa = models.CharField(max_length=50)
    cantidad = models.IntegerField()
    producto_nombre = models.CharField(max_length=200)
    precio_unitario = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    precio = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    # Datos de auditoría
    motivo = models.TextField()
    usuario = models.CharField(max_length=100) # Nombre del mozo/admin

    def save(self, *args, **kwargs):
        self.precio = float(self.cantidad) * float(self.precio_unitario)
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.producto_nombre} - {self.motivo}"

class CajaSesion(models.Model):
    # CAMBIO 2: Usar settings.AUTH_USER_MODEL en vez de User
    usuario = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT) 
    
    fecha_apertura = models.DateTimeField(auto_now_add=True)
    fecha_cierre = models.DateTimeField(null=True, blank=True)
    
    monto_inicial = models.DecimalField(max_digits=10, decimal_places=2)
    monto_final_sistema = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    monto_final_real = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    diferencia = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    
    estado = models.CharField(max_length=20, default='ABIERTA') 

    def __str__(self):
        # Ajustamos el string para evitar errores si el modelo de usuario es distinto
        return f"Caja {self.id} - {self.estado}"

class Pago(models.Model):
    METODOS_PAGO = [
        ('EFECTIVO', 'Efectivo'),
        ('YAPE', 'Yape'),
        ('PLIN', 'Plin'),
        ('TARJETA', 'Tarjeta'),
        ('TRANSFERENCIA', 'Transferencia'),
    ]

    orden = models.ForeignKey(Orden, on_delete=models.PROTECT, related_name='pagos')
    
    # --- CAMBIA ESTA LÍNEA ---
    caja_sesion = models.ForeignKey(
        'caja.CajaSesion', # Uso string para evitar errores de importación circular si fuera el caso
        on_delete=models.SET_NULL, # Si se borra la caja, el pago queda registrado pero sin caja
        null=True, 
        blank=True, 
        related_name='ingresos'
    )
    # --------------------------
    
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    metodo_pago = models.CharField(max_length=20, choices=METODOS_PAGO)
    fecha = models.DateTimeField(auto_now_add=True)
    referencia = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return f"Pago {self.id} - {self.monto} ({self.metodo_pago})"
    METODOS_PAGO = [
        ('EFECTIVO', 'Efectivo'),
        ('YAPE', 'Yape'),
        ('PLIN', 'Plin'),
        ('TARJETA', 'Tarjeta'),
        ('TRANSFERENCIA', 'Transferencia'),
    ]

    orden = models.ForeignKey(Orden, on_delete=models.PROTECT, related_name='pagos')
    caja_sesion = models.ForeignKey(CajaSesion, on_delete=models.PROTECT, related_name='ingresos')
    
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    metodo_pago = models.CharField(max_length=20, choices=METODOS_PAGO)
    fecha = models.DateTimeField(auto_now_add=True)
    referencia = models.CharField(max_length=100, blank=True, null=True)

    def __str__(self):
        return f"Pago {self.id} - {self.monto} ({self.metodo_pago})"

class Egreso(models.Model):
    caja_sesion = models.ForeignKey(CajaSesion, on_delete=models.PROTECT, related_name='egresos')
    descripcion = models.CharField(max_length=255)
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    fecha = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Salida - S/{self.monto}: {self.descripcion}"