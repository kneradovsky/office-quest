from aiogram.types import (
    ReplyKeyboardMarkup,
    KeyboardButton,
    InlineKeyboardMarkup,
    InlineKeyboardButton,
    WebAppInfo,
)
from bot.config import WEBAPP_URL


def get_main_menu():
    return ReplyKeyboardMarkup(
        keyboard=[
            [KeyboardButton(text="🎮 Играть")],
            [KeyboardButton(text="❓ Как играть"), KeyboardButton(text="📤 Поделиться")],
        ],
        resize_keyboard=True,
    )


def get_play_button():
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [InlineKeyboardButton(
                text="🎮 Начать квест",
                web_app=WebAppInfo(url=WEBAPP_URL)
            )]
        ]
    )


def get_after_game_buttons():
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [InlineKeyboardButton(
                text="🔄 Пройти ещё раз",
                web_app=WebAppInfo(url=WEBAPP_URL)
            )],
            [InlineKeyboardButton(
                text="📤 Поделиться с коллегой",
                switch_inline_query=""
            )],
        ]
    )