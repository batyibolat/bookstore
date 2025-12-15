import os
import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv('GEMINI_API_KEY')

if not API_KEY:
    print("❌ GEMINI_API_KEY не найден в .env файле")
    print("Получите ключ: https://aistudio.google.com/apikey")
    print("Добавьте в .env: GEMINI_API_KEY=ваш_ключ")
else:
    print(f"✅ API ключ найден (длина: {len(API_KEY)} символов)")
    
    try:
        genai.configure(api_key=API_KEY)
        model = genai.GenerativeModel('gemini-2.5-flash')
        response = model.generate_content("Привет! Ответь коротко: работает ли AI?")
        
        print(f"✅ Gemini API работает!")
        print(f"Тестовый ответ: {response.text}")
        
    except Exception as e:
        print(f"❌ Ошибка при тестировании Gemini API: {e}")