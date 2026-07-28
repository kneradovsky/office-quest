import json
import base64
from io import BytesIO

from aiogram import Router, F
from aiogram.types import Message, BufferedInputFile
from aiogram.filters import Command

from bot.keyboards import get_main_menu, get_play_button, get_after_game_buttons

router = Router()


@router.message(Command("start"))
async def cmd_start(message: Message):
    await message.answer(
        "🎮 <b>Добро пожаловать в «Офисный Квест»!</b>\n\n"
        "Ты проспал, опаздываешь на работу, и теперь тебе нужно "
        "пройти через охрану, токсичных коллег и грозного шефа, "
        "придумывая самые безумные оправдания.\n\n"
        "🎯 <b>Текущий сезон:</b> «Опоздание»\n"
        "⏱ Среднее время прохождения: 2 минуты\n\n"
        "Жми <b>«Играть»</b> и начни свой квест!",
        reply_markup=get_main_menu(),
        parse_mode="HTML",
    )


@router.message(F.text == "🎮 Играть")
async def play_button(message: Message):
    await message.answer(
        "⏰ <b>Утро. Понедельник. Ты проспал.</b>\n\n"
        "Твоя миссия: пробраться на рабочее место так, "
        "чтобы никто не заподозрил, что ты опоздал на 2 часа.\n\n"
        "Готов пройти через охрану, коллег и шефа?",
        reply_markup=get_play_button(),
        parse_mode="HTML",
    )


@router.message(F.text == "❓ Как играть")
async def how_to_play(message: Message):
    await message.answer(
        "📖 <b>Как играть в «Офисный Квест»:</b>\n\n"
        "1️⃣ Ты проходишь три локации:\n"
        "<b>Проходная → Опенспейс → Кабинет шефа</b>\n\n"
        "2️⃣ На каждой локации — диалог с выбором ответа. "
        "Выбирай самую хитрую отмазку!\n\n"
        "3️⃣ Если отмазка не сработала — быстрым свайпом укради бейдж "
        "или убеги через опенспейс\n\n"
        "4️⃣ В кабинете шефа собери идеальное оправдание из двух частей\n\n"
        "5️⃣ В конце получи смешной мем и отправь его коллегам!\n\n"
        "🏆 <b>Цель:</b> пройти все три локации и получить мем с победой.",
        parse_mode="HTML",
    )


@router.message(F.text == "📤 Поделиться")
async def share_button(message: Message):
    await message.answer(
        "🎮 <b>Офисный Квест</b> — игра, где ты выкручиваешься "
        "из опоздания на работу!\n\n"
        "Пройди через охрану, коллег и шефа, придумывая безумные "
        "оправдания. А потом забери свой смешной мем!\n\n"
        "👉 @office_quest_bot — жми /start и играй!",
        parse_mode="HTML",
    )


@router.message(F.content_type == "web_app_data")
async def handle_webapp_data(message: Message):
    """Получает результат игры из WebApp и отправляет мем."""
    if message.web_app_data is None:
        data = {}
    else: 
        data = json.loads(message.web_app_data.data)

    result = data.get("result", "lose")
    quote = data.get("funnyQuote", "...")
    meme_base64 = data.get("memeImage", None)

    # Определяем текст в зависимости от результата
    results = {
        "full_win": {
            "emoji": "🏆",
            "status": "ПОБЕДА!",
            "description": "Шеф поверил! Ты на рабочем месте. Премия твоя."
        },
        "partial_win": {
            "emoji": "😅",
            "status": "ПОЧТИ ПОБЕДА",
            "description": "Дошёл до шефа, но премию не вернули."
        },
        "lose": {
            "emoji": "💀",
            "status": "ПРОВАЛ",
            "description": "Тебя уволили. Но ты можешь попробовать снова!"
        },
        "speedrun": {
            "emoji": "⚡",
            "status": "СКОРОСТНОЙ ПРОВАЛ",
            "description": "Ты вылетел с работы за рекордное время!"
        }
    }

    r = results.get(result, results["lose"])
    text = f"{r['emoji']} <b>{r['status']}</b>\n\n{quote}\n\n{r['description']}"

    if meme_base64:
        # Декодируем base64 и отправляем как фото
        try:
            # Убираем заголовок data:image/jpeg;base64, если есть
            if "," in meme_base64:
                meme_base64 = meme_base64.split(",")[1]
            image_data = base64.b64decode(meme_base64)
            photo = BufferedInputFile(image_data, filename="meme.jpg")
            await message.answer_photo(
                photo=photo,
                caption=text,
                reply_markup=get_after_game_buttons(),
                parse_mode="HTML",
            )
        except Exception as e:
            await message.answer(
                text + f"\n\n(Ошибка при отправке мема: {e})",
                reply_markup=get_after_game_buttons(),
                parse_mode="HTML",
            )
    else:
        await message.answer(
            text,
            reply_markup=get_after_game_buttons(),
            parse_mode="HTML",
        )