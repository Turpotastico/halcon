class Pago(models.Model):
    # ... otros campos ...
    orden = models.ForeignKey(Orden, on_delete=models.CASCADE, related_name='pagos')
    monto = models.DecimalField(max_digits=10, decimal_places=2)
    metodo_pago = models.CharField(max_length=20) # EFECTIVO, TARJETA, YAPE, etc.
    
    # --- MODIFICA ESTA LÍNEA ---
    # Antes seguramente estaba así: models.ForeignKey(..., on_delete=models.CASCADE)
    # Cámbialo a esto para que sea opcional:
    caja_sesion = models.ForeignKey('caja.CajaSesion', on_delete=models.SET_NULL, null=True, blank=True) 
    
    fecha = models.DateTimeField(auto_now_add=True)