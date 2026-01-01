from django.core.exceptions import ValidationError

class NumericOnlyPasswordValidator:
    def validate(self, password, user=None):
        if not password.isdigit():
            raise ValidationError("La contraseña debe contener únicamente números.")

    def get_help_text(self):
        return "La contraseña debe ser numérica."