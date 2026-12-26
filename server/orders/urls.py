from django.urls import path
from .views import OrderListView, OrderDetailView, OrderCreateView, OrderTrackView

urlpatterns = [
    path('', OrderListView.as_view(), name='order-list'),
    path('create/', OrderCreateView.as_view(), name='order-create'),
    path('track/', OrderTrackView.as_view(), name='order-track'),
    path('track/<uuid:token>/', OrderTrackView.as_view(), name='order-track-token'),
    path('<int:pk>/', OrderDetailView.as_view(), name='order-detail'),
]