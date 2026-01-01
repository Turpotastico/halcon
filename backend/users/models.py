from django.db import models
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin

# 1. Tabla de Roles (Sin cambios)
class Rol(models.Model):
    nombre = models.CharField(max_length=50, unique=True)
    descripcion = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.nombre

# 2. Manager Actualizado (Ahora pide teléfono)
class UsuarioManager(BaseUserManager):
    def create_user(self, dni, email, nombres, apellidos, telefono, password=None, **extra_fields):
        if not dni:
            raise ValueError('El usuario debe tener un DNI')
        if not email:
            raise ValueError('El usuario debe tener un email')

        email = self.normalize_email(email)
        # Creamos el usuario incluyendo el teléfono
        user = self.model(
            dni=dni, 
            email=email, 
            nombres=nombres, 
            apellidos=apellidos, 
            telefono=telefono, 
            **extra_fields
        )
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, dni, email, nombres, apellidos, telefono, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        
        return self.create_user(dni, email, nombres, apellidos, telefono, password, **extra_fields)

# 3. Tabla de Usuario (Con teléfono)
class Usuario(AbstractBaseUser, PermissionsMixin):
    dni = models.CharField(max_length=8, unique=True, primary_key=True) # ID = DNI
    email = models.EmailField(unique=True) # LOGIN = EMAIL
    nombres = models.CharField(max_length=100)
    apellidos = models.CharField(max_length=100)
    telefono = models.CharField(max_length=15) # <--- NUEVO CAMPO
    rol = models.ForeignKey(Rol, on_delete=models.SET_NULL, null=True, blank=True)
    
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    objects = UsuarioManager()

    USERNAME_FIELD = 'email'  # Usamos Email para loguearnos
    # Estos campos los pedirá la terminal al crear superusuario:
    REQUIRED_FIELDS = ['dni', 'nombres', 'apellidos', 'telefono'] 

    def __str__(self):
        return f"{self.nombres} {self.apellidos} ({self.dni})"