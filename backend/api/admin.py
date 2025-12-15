from django.contrib import admin
from .models import User, Category, Author, Book, Review, Cart, CartItem, Order, OrderItem

@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('email', 'first_name', 'last_name', 'is_staff', 'date_joined')
    search_fields = ('email', 'first_name', 'last_name')
    list_filter = ('is_staff', 'is_superuser', 'date_joined')

@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = ('order_number', 'user', 'total_amount', 'status', 'payment_status', 'created_at')
    list_filter = ('status', 'payment_status', 'created_at')
    search_fields = ('order_number', 'user__email')
    readonly_fields = ('created_at', 'updated_at')
    fieldsets = (
        ('Информация о заказе', {
            'fields': ('order_number', 'user', 'total_amount', 'status')
        }),
        ('Адреса', {
            'fields': ('shipping_address', 'billing_address')
        }),
        ('Оплата', {
            'fields': ('payment_method', 'payment_status')
        }),
        ('Даты', {
            'fields': ('created_at', 'updated_at')
        }),
    )

@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = ('order', 'book', 'quantity', 'price', 'subtotal')
    list_filter = ('order__status',)

# ... добавьте остальные модели по аналогии ...

admin.site.register(Category)
admin.site.register(Author)
admin.site.register(Book)
admin.site.register(Review)
admin.site.register(Cart)
admin.site.register(CartItem)