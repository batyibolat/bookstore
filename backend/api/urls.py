from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views
from .views import AdminOrderViewSet
from .views import AdminStoreStatsView
from .views import store_stats 
router = DefaultRouter()
router.register(r'books', views.BookViewSet, basename='book')
router.register(r'categories', views.CategoryViewSet)
router.register(r'authors', views.AuthorViewSet)
router.register(r'reviews', views.ReviewViewSet)
router.register(r'cart', views.CartViewSet, basename='cart')
router.register(r'orders', views.OrderViewSet, basename='order')
router.register(r'chat', views.ChatViewSet, basename='chat')
router.register(r'users', views.UserViewSet, basename='user')
router.register(r'admin/orders', AdminOrderViewSet, basename='admin-order')

urlpatterns = [
    path('', include(router.urls)),
    path('register/', views.RegisterView.as_view(), name='register'),
    path('token/', views.CustomTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', views.UserProfileView.as_view(), name='profile'),
    path('recommendations/', views.BookRecommendationView.as_view(), name='recommendations'),
    path('stats/', views.get_stats, name='stats'),
    path('test-chat/', views.TestChatView.as_view(), name='test_chat'),
    path('admin/store-stats/', AdminStoreStatsView.as_view(), name='admin-store-stats'), 
    path('admin/stats/', store_stats, name='admin-store-stats'),
]