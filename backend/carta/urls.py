from rest_framework.routers import DefaultRouter
from .views import ProductoViewSet, OrdenViewSet, DetalleOrdenViewSet, ItemEliminadoViewSet, EgresoViewSet, PagoViewSet, CajaSesionViewSet

router = DefaultRouter()
router.register(r'productos', ProductoViewSet)
router.register(r'ordenes', OrdenViewSet)
router.register(r'detalles', DetalleOrdenViewSet)
router.register(r'eliminados', ItemEliminadoViewSet, basename='eliminados')
router.register(r'cajas', CajaSesionViewSet, basename='cajas')
router.register(r'pagos', PagoViewSet, basename='pagos')
router.register(r'egresos', EgresoViewSet, basename='egresos')

urlpatterns = router.urls