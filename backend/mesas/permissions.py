from rest_framework import permissions

class IsSuperOrAdmin(permissions.BasePermission):
    """
    Permite acceso solo a usuarios con rol #1 (SuperAdmin) o #6 (Admin).
    """
    def has_permission(self, request, view):
        # 1. El usuario debe estar logueado
        if not request.user.is_authenticated:
            return False
            
        # 2. Verificamos el ID del rol (ajusta 'rol_id' según tu modelo User)
        # Asumiendo que tu usuario tiene un campo 'rol' que es una ForeignKey o Integer
        try:
            role_id = request.user.rol.id # Si es llave foránea
            # role_id = request.user.rol  # Si es solo un entero
            
            return role_id in [1, 6]
        except AttributeError:
            return False