import os
import django
import random
from datetime import datetime

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'bookstore.settings')
django.setup()

from api.models import User, Category, Author, Book
from django.contrib.auth.hashers import make_password

def create_test_data():
    print("Создание тестовых данных...")    
    
    try:
        User.objects.create_superuser(
            email='admin@bookstore.com',
            password='admin123',
            first_name='Admin',
            last_name='User'
        )
        print("✓ Суперпользователь создан: admin@bookstore.com / admin123")
    except Exception as e:
        print(f"Суперпользователь уже существует: {e}")    
    
    try:
        user = User.objects.create_user(
            email='test@example.com',
            password='test123',
            first_name='Тест',
            last_name='Пользователь'
        )
        print("✓ Тестовый пользователь создан: test@example.com / test123")
    except Exception as e:
        print(f"Тестовый пользователь уже существует: {e}")
    
    categories_data = [
        {'name': 'Художественная литература', 'slug': 'fiction'},
        {'name': 'Научная литература', 'slug': 'science'},
        {'name': 'Бизнес и экономика', 'slug': 'business'},
        {'name': 'Программирование', 'slug': 'programming'},
        {'name': 'Психология', 'slug': 'psychology'},
        {'name': 'Фэнтези', 'slug': 'fantasy'},
        {'name': 'Детективы', 'slug': 'detective'},
        {'name': 'Классика', 'slug': 'classics'},
        {'name': 'Биография', 'slug': 'biography'},
        {'name': 'Научпоп', 'slug': 'popular-science'},
    ]
    
    for cat_data in categories_data:
        Category.objects.get_or_create(**cat_data)
    
    print(f"✓ Создано категорий: {Category.objects.count()}")    
    
    authors_data = [
        {'name': 'Михаил Булгаков', 'biography': 'Русский писатель, драматург, театральный режиссёр.'},
        {'name': 'Джордж Оруэлл', 'biography': 'Английский писатель и публицист.'},
        {'name': 'Роберт Мартин', 'biography': 'Американский инженер-программист и писатель.'},
        {'name': 'Джеймс Клир', 'biography': 'Американский писатель и предприниматель.'},
        {'name': 'Морган Хаузел', 'biography': 'Американский писатель и инвестор.'},
        {'name': 'Лусиану Рамальо', 'biography': 'Бразильский разработчик и писатель.'},
        {'name': 'Джоан Роулинг', 'biography': 'Британская писательница.'},
        {'name': 'Стивен Кинг', 'biography': 'Американский писатель.'},
        {'name': 'Фёдор Достоевский', 'biography': 'Русский писатель.'},
        {'name': 'Лев Толстой', 'biography': 'Русский писатель.'},
    ]
    
    for author_data in authors_data:
        Author.objects.get_or_create(name=author_data['name'], defaults=author_data)
    
    print(f"✓ Создано авторов: {Author.objects.count()}")    
    
    books_data = [
        {
            'title': 'Мастер и Маргарита',
            'slug': 'master-i-margarita',
            'description': 'Один из самых загадочных и удивительных романов XX века.',
            'price': 2700.00, 
            'discount_price': 2394.00,  
            'stock_quantity': 25,
            'pages': 480,
            'publication_date': '1967-01-01',
            'category': Category.objects.get(slug='classics'),
            'authors': [Author.objects.get(name='Михаил Булгаков')],
            'isbn': '978-5-699-12345-1',
            'cover_image_url': 'https://avatars.mds.yandex.net/i?id=44847c7dab97a75cee10a250316e4affeb4b5ccb-12501258-images-thumbs&n=13',
        },
        {
            'title': '1984',
            'slug': '1984-book',
            'description': 'Антиутопический роман, описывающий тоталитарное общество.',
            'price': 2280.00, 
            'discount_price': 1794.00, 
            'stock_quantity': 30,
            'pages': 320,
            'publication_date': '1949-06-08',
            'category': Category.objects.get(slug='fiction'),
            'authors': [Author.objects.get(name='Джордж Оруэлл')],
            'isbn': '978-5-699-12345-2',
            'cover_image_url': 'https://covers.openlibrary.org/b/id/7222246-L.jpg',
        },
        {
            'title': 'Чистый код',
            'slug': 'clean-code',
            'description': 'Практическое руководство по написанию качественного кода.',
            'price': 7200.00,  
            'stock_quantity': 15,
            'pages': 464,
            'publication_date': '2008-08-01',
            'category': Category.objects.get(slug='programming'),
            'authors': [Author.objects.get(name='Роберт Мартин')],
            'isbn': '978-5-699-12345-3',
            'cover_image_url': 'https://avatars.mds.yandex.net/i?id=bbadab7c9e8055c4ff792594626faf24fcba9b60-9857494-images-thumbs&n=13',
        },
        {
            'title': 'Атомные привычки',
            'slug': 'atomic-habits',
            'description': 'Как приобрести хорошие привычки и избавиться от плохих.',
            'price': 3900.00, 
            'stock_quantity': 40,
            'pages': 320,
            'publication_date': '2018-10-16',
            'category': Category.objects.get(slug='psychology'),
            'authors': [Author.objects.get(name='Джеймс Клир')],
            'isbn': '978-5-699-12345-4',
            'cover_image_url': 'https://avatars.mds.yandex.net/i?id=51c1e62336192ea5e3d23cb7aed65bb874ef93fc-11547894-images-thumbs&n=13',
        },
        {
            'title': 'Психология денег',
            'slug': 'psychology-of-money',
            'description': 'Как разбогатеть и остаться богатым.',
            'price': 5340.00, 
            'stock_quantity': 35,
            'pages': 256,
            'publication_date': '2020-09-08',
            'category': Category.objects.get(slug='business'),
            'authors': [Author.objects.get(name='Морган Хаузел')],
            'isbn': '978-5-699-12345-5',
            'cover_image_url': 'https://avatars.mds.yandex.net/i?id=f5955d84151ddba06ac36887db3223652c3e29fd-5578507-images-thumbs&n=13',
        },
        {
            'title': 'Гарри Поттер и философский камень',
            'slug': 'harry-potter-1',
            'description': 'Первая книга серии о Гарри Поттере.',
            'price': 3300.00,  
            'discount_price': 2700.00, 
            'stock_quantity': 50,
            'pages': 432,
            'publication_date': '1997-06-26',
            'category': Category.objects.get(slug='fantasy'),
            'authors': [Author.objects.get(name='Джоан Роулинг')],
            'isbn': '978-5-699-12345-6',
            'cover_image_url': 'https://avatars.mds.yandex.net/i?id=89a4c3aa3da21ee33cc39c72f7e2a842dbc75bf4-8185766-images-thumbs&n=13',
        },
        {
            'title': 'Сияние',
            'slug': 'the-shining',
            'description': 'Классический роман ужасов.',
            'price': 3120.00, 
            'stock_quantity': 28,
            'pages': 447,
            'publication_date': '1977-01-28',
            'category': Category.objects.get(slug='fiction'),
            'authors': [Author.objects.get(name='Стивен Кинг')],
            'isbn': '978-5-699-12345-7',
            'cover_image_url': 'https://avatars.mds.yandex.net/i?id=4c0a78d6857cb1997508f3f13b6148fb2d8d2f70-5736044-images-thumbs&n=13',
        },
        {
            'title': 'Преступление и наказание',
            'slug': 'crime-and-punishment',
            'description': 'Роман о моральных дилеммах.',
            'price': 2520.00,  
            'stock_quantity': 22,
            'pages': 672,
            'publication_date': '1866-01-01',
            'category': Category.objects.get(slug='classics'),
            'authors': [Author.objects.get(name='Фёдор Достоевский')],
            'isbn': '978-5-699-12345-8',
            'cover_image_url': 'https://avatars.mds.yandex.net/i?id=e3b005a4619cb4030ea122dce6418878cd754b9a-5234649-images-thumbs&n=13',
        },
    ]
    
    for book_data in books_data:
        authors = book_data.pop('authors')
        book, created = Book.objects.get_or_create(slug=book_data['slug'], defaults=book_data)
        if created:
            book.authors.set(authors)
            book.save()
            print(f"✓ Создана книга: {book.title}")
    
    print(f"\n✅ Тестовые данные успешно созданы!")
    print(f"📚 Книг: {Book.objects.count()}")
    print(f"👤 Авторов: {Author.objects.count()}")
    print(f"📂 Категорий: {Category.objects.count()}")
    print(f"\n👨‍💼 Тестовые пользователи:")
    print(f"   • admin@bookstore.com / admin123 (суперпользователь)")
    print(f"   • test@example.com / test123 (обычный пользователь)")

if __name__ == '__main__':
    create_test_data()