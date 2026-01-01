"""
Django settings for adminhalcon project.
Configurado para producción en Hostinger.
"""

from pathlib import Path
from datetime import timedelta
import os

# Directorio base del proyecto
BASE_DIR = Path(__file__).resolve().parent.parent

# SEGURIDAD: Mantén esta clave en secreto en producción
SECRET_KEY = 'django-insecure-*9$ggn$a)1rq7b+o(s8!3xk0t83cy++j%q2ge()6@2+6v)8t+f'

# DESACTIVAR DEBUG EN PRODUCCIÓN
DEBUG = False

# Dominios permitidos (Se eliminaron protocolos y rutas adicionales)
ALLOWED_HOSTS = ['halconsys.com', 'www.halconsys.com', '145.223.77.11']

# Aplicaciones instaladas
INSTALLED_APPS = [
    'carta',
    'mesas',
    'users',
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'django_filters',
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': (
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    )
}

MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware', # Debe ir arriba de todo
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# Configuración de JWT para autenticación
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(minutes=60),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=1),
    'USER_ID_FIELD': 'dni',
    'USER_ID_CLAIM': 'user_id',
}

# ORÍGENES PERMITIDOS PARA EL FRONTEND (React)
CORS_ALLOWED_ORIGINS = [
    "https://halconsys.com",
    "https://www.halconsys.com",
    "http://localhost:5173",
]

ROOT_URLCONF = 'adminhalcon.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'adminhalcon.wsgi.application'

# BASE DE DATOS: Actualiza con tus credenciales de Hostinger
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.mysql',
        'NAME': 'u123456789_adminhalcon_db', # Reemplaza con el nombre real
        'USER': 'u123456789_root',           # Reemplaza con el usuario real
        'PASSWORD': 'TuPasswordSeguro',      # Reemplaza con tu contraseña
        'HOST': 'localhost', 
        'PORT': '3306',
    }
}

# Validadores de contraseña
AUTH_PASSWORD_VALIDATORS = [
    {'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator'},
    {'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator', 'OPTIONS': {'min_length': 6}},
    {'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator'},
    {'NAME': 'users.validators.NumericOnlyPasswordValidator'},
]

# Configuración regional
LANGUAGE_CODE = 'es-pe'
TIME_ZONE = 'America/Lima'
USE_I18N = True
USE_TZ = True

# Archivos estáticos para el Administrador de Django
STATIC_URL = 'static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
AUTH_USER_MODEL = 'users.Usuario'