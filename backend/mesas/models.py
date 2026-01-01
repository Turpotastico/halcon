from django.db import models

class Mesa(models.Model):
    ESTADOS = [
        ('LIBRE', 'Libre'),
        ('OCUPADA', 'Ocupada'),
        ('RESERVADA', 'Reservada'),
        ('MANTENIMIENTO', 'Mantenimiento'),
    ]

    ZONAS = [
        ('INTERIOR', 'Interior'),
        ('TERRAZA', 'Terraza'),
        ('VIP', 'Zona VIP'),
        ('BARRA', 'Barra'),
    ]

    codigo = models.CharField(max_length=10, unique=True)
    capacidad = models.IntegerField(default=4)
    estado = models.CharField(max_length=20, choices=ESTADOS, default='LIBRE')
    
    zona = models.CharField(max_length=20, choices=ZONAS, default='INTERIOR')

    def __str__(self):
        return f"Mesa {self.codigo} ({self.estado})"