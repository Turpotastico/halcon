from rest_framework.routers import DefaultRouter
from .views import MesaViewSet

router = DefaultRouter()
router.register(r'mesas', MesaViewSet)

urlpatterns = router.urls