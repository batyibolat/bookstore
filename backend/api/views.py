# backend/api/views.py
from rest_framework import viewsets, generics, status, permissions
from rest_framework.response import Response
from rest_framework.decorators import action
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenObtainPairView
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from django.db.models import Sum, Count, Q
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAdminUser
from .permissions import IsAdminUser
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated, IsAdminUser
from .models import Category, Author, Book, Review, Cart, CartItem, Order, OrderItem, ChatHistory
from .serializers import (
    UserSerializer, UserRegisterSerializer, CategorySerializer, 
    AuthorSerializer, BookSerializer, ReviewSerializer,
    CartSerializer, CartItemSerializer, OrderSerializer, ChatHistorySerializer,
    LoginSerializer, BookReadSerializer, BookWriteSerializer
)
import google.generativeai as genai
import os
import uuid
from django.conf import settings
from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import AllowAny, IsAdminUser
User = get_user_model()

# Настройка Gemini AI
genai.configure(api_key=settings.GEMINI_API_KEY)
model = genai.GenerativeModel('gemini-2.5-flash')

class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    @action(detail=False, methods=['get'])
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
class CustomTokenObtainPairView(TokenObtainPairView):
    def post(self, request, *args, **kwargs):
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            user = User.objects.get(email=request.data['email'])
            response.data['user'] = UserSerializer(user).data
        return response

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = UserRegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()        
        Cart.objects.create(user=user)        
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]

class AuthorViewSet(viewsets.ModelViewSet):
    queryset = Author.objects.all()
    serializer_class = AuthorSerializer
    permission_classes = [permissions.AllowAny]

class BookViewSet(ModelViewSet):
    queryset = Book.objects.all().select_related('category').prefetch_related('authors')
    lookup_field = 'slug'

    def get_permissions(self):
        # 📖 Просмотр — всем
        if self.action in ['list', 'retrieve']:
            return [AllowAny()]
        # ✏️ Создание / редактирование / удаление — только админу
        return [IsAdminUser()]

    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return BookWriteSerializer
        return BookReadSerializer

    def get_queryset(self):
        queryset = super().get_queryset()        
        category_slug = self.request.query_params.get('category')
        if category_slug:
            queryset = queryset.filter(category__slug=category_slug)        
        author_id = self.request.query_params.get('author')
        if author_id:
            queryset = queryset.filter(authors__id=author_id)        
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        if min_price:
            queryset = queryset.filter(price__gte=float(min_price))
        if max_price:
            queryset = queryset.filter(price__lte=float(max_price))
        
        # Поиск
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(title__icontains=search) |
                Q(description__icontains=search) |
                Q(authors__name__icontains=search)
            ).distinct()
        
        return queryset

    @action(detail=False, methods=['get'])
    def featured(self, request):
        featured_books = self.get_queryset().order_by('-created_at')[:8]
        serializer = self.get_serializer(featured_books, many=True)
        return Response(serializer.data)
    
# Создайте вью для получения данных пользователя
class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user
    
    def update(self, request, *args, **kwargs):
        # Обработка camelCase полей
        data = request.data.copy()
        if 'firstName' in data:
            data['first_name'] = data.pop('firstName')
        if 'lastName' in data:
            data['last_name'] = data.pop('lastName')
        
        serializer = self.get_serializer(self.get_object(), data=data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        
        return Response(serializer.data)

class ReviewViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.all().select_related('user', 'book')
    serializer_class = ReviewSerializer
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

class CartViewSet(viewsets.ModelViewSet):
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Cart.objects.filter(user=self.request.user)

    def get_object(self):
        return self.request.user.cart

    def list(self, request):
        cart = self.get_object()
        serializer = self.get_serializer(cart)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart = self.request.user.cart
        book_id = request.data.get('book_id')
        quantity = int(request.data.get('quantity', 1))
        
        book = get_object_or_404(Book, id=book_id)
        
        # Проверяем наличие товара
        if book.stock_quantity < quantity:
            return Response(
                {'error': f'Only {book.stock_quantity} items available'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            book=book,
            defaults={'quantity': quantity}
        )
        
        if not created:
            cart_item.quantity += quantity
            cart_item.save()
        
        serializer = CartItemSerializer(cart_item)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def update_item(self, request):
        cart = self.request.user.cart
        item_id = request.data.get('item_id')
        quantity = int(request.data.get('quantity', 1))
        
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        
        if quantity <= 0:
            cart_item.delete()
            return Response({'message': 'Item removed from cart'})
        
        cart_item.quantity = quantity
        cart_item.save()
        
        serializer = CartItemSerializer(cart_item)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def cart_summary(self, request):
        """Получить сводку корзины (для проверки работы)"""
        cart = self.get_object()
        return Response({
            'id': cart.id,
            'user_id': cart.user.id,
            'total_items': cart.total_items,
            'total_price': cart.total_price,
            'item_count': cart.items.count(),
        })

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart = self.request.user.cart
        item_id = request.data.get('item_id')
        
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        cart_item.delete()
        
        return Response({'message': 'Item removed from cart'})

    @action(detail=False, methods=['post'])
    def clear(self, request):
        cart = self.request.user.cart
        cart.items.all().delete()
        return Response({'message': 'Cart cleared'})
    serializer_class = CartSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Cart.objects.filter(user=self.request.user)

    def get_object(self):
        return self.request.user.cart
    

    @action(detail=False, methods=['post'])
    def add_item(self, request):
        cart = self.request.user.cart
        book_id = request.data.get('book_id')
        quantity = int(request.data.get('quantity', 1))
        
        book = get_object_or_404(Book, id=book_id)
        
        # Проверяем наличие товара
        if book.stock_quantity < quantity:
            return Response(
                {'error': f'Only {book.stock_quantity} items available'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            book=book,
            defaults={'quantity': quantity}
        )
        
        if not created:
            cart_item.quantity += quantity
            cart_item.save()
        
        serializer = CartItemSerializer(cart_item)
        return Response(serializer.data)

    @action(detail=False, methods=['post'])
    def update_item(self, request):
        cart = self.request.user.cart
        item_id = request.data.get('item_id')
        quantity = int(request.data.get('quantity', 1))
        
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        
        if quantity <= 0:
            cart_item.delete()
            return Response({'message': 'Item removed from cart'})
        
        cart_item.quantity = quantity
        cart_item.save()
        
        serializer = CartItemSerializer(cart_item)
        return Response(serializer.data)
    # backend/api/views.py - добавьте в CartViewSet
    @action(detail=False, methods=['get'])
    def cart_summary(self, request):
        """Получить сводку корзины (для проверки работы)"""
        cart = self.get_object()
        return Response({
            'id': cart.id,
            'user_id': cart.user.id,
            'total_items': cart.total_items,
            'total_price': cart.total_price,
            'item_count': cart.items.count(),
        })

    @action(detail=False, methods=['post'])
    def remove_item(self, request):
        cart = self.request.user.cart
        item_id = request.data.get('item_id')
        
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        cart_item.delete()
        
        return Response({'message': 'Item removed from cart'})

    @action(detail=False, methods=['post'])
    def clear(self, request):
        cart = self.request.user.cart
        cart.items.all().delete()
        return Response({'message': 'Cart cleared'})

class OrderViewSet(viewsets.ModelViewSet):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)

    def create(self, request):
        cart = request.user.cart
        
        if cart.total_items == 0:
            return Response(
                {'error': 'Cart is empty'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Создаем заказ
        order = Order.objects.create(
            user=request.user,
            total_amount=cart.total_price,
            shipping_address=request.data.get('shipping_address'),
            billing_address=request.data.get('billing_address', ''),
            payment_method=request.data.get('payment_method', 'card'),
        )
        
        # Создаем элементы заказа
        for cart_item in cart.items.all():
            OrderItem.objects.create(
                order=order,
                book=cart_item.book,
                quantity=cart_item.quantity,
                price=cart_item.book.current_price,
                subtotal=cart_item.total_price
            )
            
            # Обновляем количество на складе
            cart_item.book.stock_quantity -= cart_item.quantity
            cart_item.book.save()
        
        # Очищаем корзину
        cart.items.all().delete()
        
        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    @action(detail=False, methods=['get'])
    def user_orders(self, request):
        """Получить все заказы текущего пользователя"""
        orders = Order.objects.filter(user=request.user).order_by('-created_at')
        page = self.paginate_queryset(orders)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(orders, many=True)
        return Response(serializer.data)

class ChatViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request):
        message = request.data.get('message', '').strip()
        session_id = request.data.get('session_id')
        
        if not message:
            return Response({'error': 'Message is required'}, status=400)        
        if not session_id:
            session_id = str(uuid.uuid4())
        
        try:
            ChatHistory.objects.create(
                user=request.user,
                session_id=session_id,
                message=message,
                is_from_user=True
            )            
            if not settings.GEMINI_API_KEY:
                ai_response = "Извините, сервис AI консультанта временно недоступен. Для получения консультации свяжитесь с нами по телефону или email."                
                ChatHistory.objects.create(
                    user=request.user,
                    session_id=session_id,
                    message=message,
                    response=ai_response,
                    is_from_user=False
                )
                return Response({
                    'response': ai_response,
                    'session_id': session_id
                })            
            chat_history = ChatHistory.objects.filter(
                session_id=session_id,
                user=request.user
            ).order_by('-created_at')[:5]            
            context = """Ты - консультант интернет-магазина книг BookStore. 
            Отвечай на русском языке вежливо и профессионально.
            
            Твоя задача:
            1. Помогать с выбором книг по жанрам, авторам, темам
            2. Отвечать на вопросы о наличии книг
            3. Рассказывать о скидках и акциях
            4. Консультировать по условиям доставки и оплаты
            5. Рекомендовать книги на основе интересов пользователя
            
            Если не знаешь ответа - честно говори об этом и предлагай связаться с поддержкой.
            Будь дружелюбным и полезным.
            
            Наш магазин предлагает:
            - Художественную литературу
            - Книги по программированию и IT
            - Бизнес-литературу
            - Психологию и саморазвитие
            - Бесплатную доставку от 5000 тенге
            
            Если пользователь спрашивает о книгах, рекомендуй популярные книги из соответствующих категорий.
            """            
            chat_context = ""
            for chat in reversed(chat_history):
                if chat.is_from_user:
                    chat_context += f"\nПользователь: {chat.message}"
                elif chat.response:
                    chat_context += f"\nКонсультант: {chat.response}"
            full_prompt = f"{context}\n\nИстория диалога:{chat_context}\n\nПользователь: {message}\nКонсультант:"            
            try:
                generation_config = {
                    "temperature": 0.7,
                    "top_p": 0.8,
                    "top_k": 40,
                    "max_output_tokens": 1024,
                }
                
                safety_settings = [
                    {
                        "category": "HARM_CATEGORY_HARASSMENT",
                        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        "category": "HARM_CATEGORY_HATE_SPEECH",
                        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
                    }
                ]                
                model = genai.GenerativeModel(
                    model_name="gemini-2.5-flash", 
                    generation_config=generation_config,
                    safety_settings=safety_settings
                )
                response = model.generate_content(full_prompt)
                ai_response = response.text.strip()                
                if not ai_response:
                    ai_response = "Извините, я не смог обработать ваш запрос. Пожалуйста, попробуйте переформулировать вопрос."
                
            except Exception as ai_error:
                print(f"Gemini API error: {ai_error}")
                ai_response = "Извините, произошла ошибка при обработке запроса. Пожалуйста, попробуйте позже или свяжитесь с поддержкой."
            
            # Сохраняем ответ AI
            ChatHistory.objects.create(
                user=request.user,
                session_id=session_id,
                message=message,
                response=ai_response,
                is_from_user=False
            )
            
            return Response({
                'response': ai_response,
                'session_id': session_id
            })
            
        except Exception as e:
            print(f"Chat error: {e}")
            return Response({
                'response': 'Извините, произошла внутренняя ошибка. Пожалуйста, попробуйте позже.',
                'session_id': session_id if 'session_id' in locals() else str(uuid.uuid4())
            }, status=500)

    @action(detail=False, methods=['get'])
    def history(self, request):
        session_id = request.query_params.get('session_id')
        if session_id:
            history = ChatHistory.objects.filter(
                user=request.user,
                session_id=session_id
            ).order_by('created_at')
        else:
            history = ChatHistory.objects.filter(
                user=request.user
            ).order_by('-created_at')[:20]
        
        serializer = ChatHistorySerializer(history, many=True)
        return Response(serializer.data)
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request):
        message = request.data.get('message', '').strip()
        session_id = request.data.get('session_id')
        
        if not message:
            return Response({'error': 'Message is required'}, status=400)
        
        # Если session_id не предоставлен, генерируем новый
        if not session_id:
            session_id = str(uuid.uuid4())
        
        try:
            # Сохраняем сообщение пользователя
            ChatHistory.objects.create(
                user=request.user,
                session_id=session_id,
                message=message,
                is_from_user=True
            )
            
            # Проверяем наличие API ключа
            if not settings.GEMINI_API_KEY:
                ai_response = "Извините, сервис AI консультанта временно недоступен. Для получения консультации свяжитесь с нами по телефону или email."
                
                # Сохраняем ответ
                ChatHistory.objects.create(
                    user=request.user,
                    session_id=session_id,
                    message=message,
                    response=ai_response,
                    is_from_user=False
                )
                
                return Response({
                    'response': ai_response,
                    'session_id': session_id
                })
            
            # Получаем историю чата для контекста (последние 5 сообщений)
            chat_history = ChatHistory.objects.filter(
                session_id=session_id,
                user=request.user
            ).order_by('-created_at')[:5]
            
            # Формируем контекст для AI с более четкими инструкциями
            context = """Ты - консультант интернет-магазина книг BookStore. 
            Отвечай на русском языке вежливо и профессионально.
            
            Твоя задача:
            1. Помогать с выбором книг по жанрам, авторам, темам
            2. Отвечать на вопросы о наличии книг
            3. Рассказывать о скидках и акциях
            4. Консультировать по условиям доставки и оплаты
            5. Рекомендовать книги на основе интересов пользователя
            
            Если не знаешь ответа - честно говори об этом и предлагай связаться с поддержкой.
            Будь дружелюбным и полезным.
            
            Наш магазин предлагает:
            - Художественную литературу
            - Книги по программированию и IT
            - Бизнес-литературу
            - Психологию и саморазвитие
            - Бесплатную доставку от 5000 тенге
            
            Если пользователь спрашивает о книгах, рекомендуй популярные книги из соответствующих категорий.
            """            
            chat_context = ""
            for chat in reversed(chat_history):
                if chat.is_from_user:
                    chat_context += f"\nПользователь: {chat.message}"
                elif chat.response:
                    chat_context += f"\nКонсультант: {chat.response}"
            
            full_prompt = f"{context}\n\nИстория диалога:{chat_context}\n\nПользователь: {message}\nКонсультант:"
            
            try:
                generation_config = {
                    "temperature": 0.7,
                    "top_p": 0.8,
                    "top_k": 40,
                    "max_output_tokens": 1024,
                }
                
                safety_settings = [
                    {
                        "category": "HARM_CATEGORY_HARASSMENT",
                        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        "category": "HARM_CATEGORY_HATE_SPEECH",
                        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        "category": "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
                    },
                    {
                        "category": "HARM_CATEGORY_DANGEROUS_CONTENT",
                        "threshold": "BLOCK_MEDIUM_AND_ABOVE"
                    }
                ]
                
                model = genai.GenerativeModel(
                    model_name="gemini-2.5-flash",  # Используем более стабильную модель
                    generation_config=generation_config,
                    safety_settings=safety_settings
                )
                
                response = model.generate_content(full_prompt)
                ai_response = response.text.strip()
                
                # Проверяем, что ответ не пустой
                if not ai_response:
                    ai_response = "Извините, я не смог обработать ваш запрос. Пожалуйста, попробуйте переформулировать вопрос."
                
            except Exception as ai_error:
                print(f"Gemini API error: {ai_error}")
                ai_response = "Извините, произошла ошибка при обработке запроса. Пожалуйста, попробуйте позже или свяжитесь с поддержкой."
            
            # Сохраняем ответ AI
            ChatHistory.objects.create(
                user=request.user,
                session_id=session_id,
                message=message,
                response=ai_response,
                is_from_user=False
            )
            
            return Response({
                'response': ai_response,
                'session_id': session_id
            })
            
        except Exception as e:
            print(f"Chat error: {e}")
            return Response({
                'response': 'Извините, произошла внутренняя ошибка. Пожалуйста, попробуйте позже.',
                'session_id': session_id if 'session_id' in locals() else str(uuid.uuid4())
            }, status=500)
    permission_classes = [permissions.IsAuthenticated]

    def create(self, request):
        message = request.data.get('message', '').strip()
        session_id = request.data.get('session_id')
        
        if not message:
            return Response({'error': 'Message is required'}, status=400)        
        if not session_id:
            session_id = str(uuid.uuid4())        
        try:
            user_message = ChatHistory.objects.create(
                user=request.user,
                session_id=session_id,
                message=message,
                is_from_user=True
            )
        except Exception as e:
            return Response({'error': f'Failed to save message: {str(e)}'}, status=500)
        
        try:
            chat_history = ChatHistory.objects.filter(
                session_id=session_id,
                user=request.user
            ).order_by('created_at')[:10]            
            context = """Ты - консультант интернет-магазина книг BookStore.
            Твоя задача - помогать пользователям с выбором книг, отвечать на вопросы о наличии, 
            ценах, авторах, жанрах. Будь вежливым и полезным.
            
            Особенности нашего магазина:
            1. У нас большой выбор классической литературы
            2. Есть книги по программированию и бизнесу
            3. Предоставляем бесплатную доставку от 5000 тенге
            4. Есть система скидок и промокодов
            
            Если пользователь спрашивает о книгах по теме, рекомендуй популярные книги в этой области.
            Если спрашивает о цене или наличии - попроси уточнить конкретную книгу.
            Всегда старайся давать развернутые и полезные ответы.
            
            Текущий диалог:"""
            
            for chat in chat_history:
                if chat.is_from_user:
                    context += f"\nПользователь: {chat.message}"
                elif chat.response:
                    context += f"\nКонсультант: {chat.response}"
            
            context += f"\nПользователь: {message}\nКонсультант:"
            
            # Генерируем ответ через Gemini API
            # Проверяем наличие API ключа
            if not settings.GEMINI_API_KEY:
                ai_response = "Извините, сервис AI консультанта временно недоступен. Пожалуйста, свяжитесь с администратором."
            else:
                try:
                    response = model.generate_content(context)
                    ai_response = response.text
                except Exception as ai_error:
                    print(f"Gemini API error: {ai_error}")
                    ai_response = "Извините, произошла ошибка при обработке запроса. Пожалуйста, попробуйте позже."
            
            # Сохраняем ответ AI
            ChatHistory.objects.create(
                user=request.user,
                session_id=session_id,
                message=message,
                response=ai_response,
                is_from_user=False
            )
            
            return Response({
                'response': ai_response,
                'session_id': session_id
            })
            
        except Exception as e:
            print(f"Chat error: {e}")
            # Возвращаем хотя бы session_id даже при ошибке
            return Response({
                'response': 'Извините, произошла ошибка. Пожалуйста, попробуйте позже.',
                'session_id': session_id
            }, status=500)

    @action(detail=False, methods=['get'])
    def history(self, request):
        session_id = request.query_params.get('session_id')
        if session_id:
            history = ChatHistory.objects.filter(
                user=request.user,
                session_id=session_id
            ).order_by('created_at')
        else:
            history = ChatHistory.objects.filter(
                user=request.user
            ).order_by('-created_at')[:20]
        
        serializer = ChatHistorySerializer(history, many=True)
        return Response(serializer.data)

def get_stats(request):
    """Получение статистики магазина"""
    if not request.user.is_staff:
        return Response(
            {'error': 'Доступ запрещен. Только для администраторов.'},
            status=status.HTTP_403_FORBIDDEN
        )
    
    stats = {
        'total_books': Book.objects.count(),
        'total_authors': Author.objects.count(),
        'total_categories': Category.objects.count(),
        'total_users': User.objects.count(),
        'total_orders': Order.objects.count(),
        'total_revenue': Order.objects.aggregate(
            total=Sum('total_amount')
        )['total'] or 0,
        'top_books': Book.objects.annotate(
            order_count=Count('orderitem')
        ).order_by('-order_count')[:5].values('title', 'order_count'),
        'recent_orders': Order.objects.order_by('-created_at')[:10].values(
            'id', 'user__email', 'total_amount', 'status', 'created_at'
        )
    }
    
    return Response(stats)

@api_view(['GET'])
@permission_classes([IsAuthenticated, IsAdminUser])
def store_stats(request):
    """Получение общей статистики магазина для админ-панели"""
    try:
        from django.db.models import Count, Sum
        
        # Общая статистика
        total_books = Book.objects.count()
        total_authors = Author.objects.count()
        total_users = User.objects.count()
        total_orders = Order.objects.count()
        
        # Выручка (только доставленные заказы)
        total_revenue_result = Order.objects.filter(status='delivered').aggregate(
            total=Sum('total_amount')
        )
        total_revenue = float(total_revenue_result['total'] or 0)
        
        # Топ-5 книг по количеству заказов
        top_books = Book.objects.annotate(
            order_count=Count('orderitem')
        ).order_by('-order_count')[:5].values('title', 'order_count')
        
        # Последние 10 заказов
        recent_orders = Order.objects.select_related('user').order_by('-created_at')[:10].values(
            'id', 'user__email', 'total_amount', 'status', 'created_at'
        )
        
        # Конвертируем QuerySet в списки
        top_books_list = []
        for book in top_books:
            top_books_list.append({
                'title': book['title'],
                'order_count': book['order_count']
            })
        
        recent_orders_list = []
        for order in recent_orders:
            recent_orders_list.append({
                'id': order['id'],
                'user__email': order['user__email'],
                'total_amount': float(order['total_amount']) if order['total_amount'] else 0,
                'status': order['status'],
                'created_at': order['created_at']
            })
        
        stats = {
            'total_books': total_books,
            'total_authors': total_authors,
            'total_users': total_users,
            'total_orders': total_orders,
            'total_revenue': total_revenue,
            'top_books': top_books_list,
            'recent_orders': recent_orders_list,
        }
        
        return Response(stats)
        
    except Exception as e:
        print(f"Error in store_stats: {str(e)}")
        import traceback
        traceback.print_exc()
        return Response(
            {'error': 'Internal server error', 'detail': str(e)},
            status=status.HTTP_500_INTERNAL_SERVER_ERROR
        )
class AdminStoreStatsView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    
    def get(self, request):
        """Получение статистики магазина для админ-панели"""
        try:
            total_books = Book.objects.count()
            total_authors = Author.objects.count()
            total_users = User.objects.count()
            total_orders = Order.objects.count()
            total_revenue = Order.objects.filter(status='delivered').aggregate(
                total=Sum('total_amount')
            )['total'] or 0
            
            # Топ книг
            top_books = Book.objects.annotate(
                order_count=Count('orderitem')
            ).order_by('-order_count')[:5].values('id', 'title', 'order_count')
            
            # Последние заказы
            recent_orders = Order.objects.select_related('user').order_by('-created_at')[:10].values(
                'id', 'user__email', 'total_amount', 'status', 'created_at'
            )
            
            data = {
                'total_books': total_books,
                'total_authors': total_authors,
                'total_users': total_users,
                'total_orders': total_orders,
                'total_revenue': float(total_revenue),
                'top_books': list(top_books),
                'recent_orders': list(recent_orders),
            }
            
            return Response(data)
            
        except Exception as e:
            print(f"Admin stats error: {e}")
            return Response(
                {'error': str(e)},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )
# backend/api/views.py
class TestChatView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        """Тестовый эндпоинт для проверки работы Gemini API"""
        try:
            # Проверяем наличие API ключа
            if not settings.GEMINI_API_KEY:
                return Response({
                    'status': 'error',
                    'message': 'GEMINI_API_KEY не настроен'
                }, status=400)
            
            # Простой тестовый промпт
            test_prompt = "Привет! Ответь коротко: работает ли AI консультант?"
            
            model = genai.GenerativeModel('gemini-2.5-flash')
            response = model.generate_content(test_prompt)
            
            return Response({
                'status': 'success',
                'api_key_set': bool(settings.GEMINI_API_KEY),
                'api_key_length': len(settings.GEMINI_API_KEY) if settings.GEMINI_API_KEY else 0,
                'response': response.text if response else 'Нет ответа',
                'test_prompt': test_prompt
            })
            
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e),
                'api_key_set': bool(settings.GEMINI_API_KEY)
            }, status=500)

    def post(self, request):
        """Тестовый POST для проверки"""
        message = request.data.get('message', 'Привет! Как дела?')
        
        try:
            if not settings.GEMINI_API_KEY:
                return Response({
                    'status': 'error',
                    'message': 'GEMINI_API_KEY не настроен'
                }, status=400)
            
            model = genai.GenerativeModel('gemini-2.5-flash')
            response = model.generate_content(f"Ответь на русском: {message}")
            
            return Response({
                'status': 'success',
                'request': message,
                'response': response.text if response else 'Нет ответа'
            })
            
        except Exception as e:
            return Response({
                'status': 'error',
                'message': str(e)
            }, status=500)

class BookRecommendationView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        preferences = request.data.get('preferences', '')
        
        if not preferences:
            return Response({'error': 'Preferences are required'}, status=400)
        
        try:
            prompt = f"""Пользователь ищет книги со следующими предпочтениями: {preferences}
            Порекомендуй 5 книг в формате:
            1. Название книги - Автор - Краткое описание (2-3 предложения)
            2. ...
            
            Рекомендуй только реально существующие популярные книги."""
            
            response = model.generate_content(prompt)
            
            # Парсим рекомендации и ищем книги в базе
            recommendations = response.text.split('\n')
            books_data = []
            
            for rec in recommendations:
                if rec.strip() and rec[0].isdigit():
                    parts = rec.split(' - ')
                    if len(parts) >= 2:
                        title = parts[0].split('. ', 1)[-1].strip()
                        author_name = parts[1].strip()
                        
                        # Ищем книги по названию
                        books = Book.objects.filter(
                            title__icontains=title[:50]
                        )[:3]
                        
                        for book in books:
                            books_data.append({
                                'title': book.title,
                                'authors': [author.name for author in book.authors.all()],
                                'price': str(book.current_price),
                                'description': book.description[:100] + '...' if book.description else '',
                                'slug': book.slug
                            })
            
            return Response({
                'recommendations': response.text,
                'books': books_data[:5]  # Ограничиваем 5 книгами
            })
            
        except Exception as e:
            return Response({'error': str(e)}, status=500)

# backend/api/views.py - добавьте в конец файла

# Импортируем пермишен
from .permissions import IsAdminUser

class AdminOrderViewSet(viewsets.ModelViewSet):
    """
    API для управления заказами (только для администраторов)
    """
    queryset = Order.objects.all().select_related('user').prefetch_related('items')
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated, IsAdminUser]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Фильтрация по статусу
        status = self.request.query_params.get('status')
        if status:
            queryset = queryset.filter(status=status)
        
        # Фильтрация по дате
        start_date = self.request.query_params.get('start_date')
        end_date = self.request.query_params.get('end_date')
        if start_date:
            queryset = queryset.filter(created_at__gte=start_date)
        if end_date:
            queryset = queryset.filter(created_at__lte=end_date)
        
        # Поиск по email пользователя
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(user__email__icontains=search) |
                Q(order_number__icontains=search)
            )
        
        return queryset.order_by('-created_at')
    
    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        """Обновление статуса заказа"""
        order = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in dict(Order.ORDER_STATUS):
            return Response(
                {'error': f'Invalid status. Available: {[s[0] for s in Order.ORDER_STATUS]}'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        order.status = new_status
        order.save()
        
        serializer = self.get_serializer(order)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def statistics(self, request):
        """Статистика по заказам"""
        total_orders = Order.objects.count()
        total_revenue = Order.objects.filter(status='delivered').aggregate(
            total=Sum('total_amount')
        )['total'] or 0
        
        # Статистика по статусам
        status_stats = Order.objects.values('status').annotate(
            count=Count('id'),
            revenue=Sum('total_amount')
        )
        
        # Продажи по дням (последние 30 дней)
        from django.utils import timezone
        from django.db.models.functions import TruncDate
        
        thirty_days_ago = timezone.now() - timezone.timedelta(days=30)
        daily_sales = Order.objects.filter(
            created_at__gte=thirty_days_ago
        ).annotate(
            date=TruncDate('created_at')
        ).values('date').annotate(
            orders=Count('id'),
            revenue=Sum('total_amount')
        ).order_by('date')
        
        return Response({
            'total_orders': total_orders,
            'total_revenue': float(total_revenue),
            'status_stats': list(status_stats),
            'daily_sales': list(daily_sales),
        })