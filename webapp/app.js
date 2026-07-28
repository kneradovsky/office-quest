// ==================== КОНФИГ ИГРЫ ====================
const SEASON_CONFIG = {
    meta: {
        id: "season_1",
        title: "Опоздание",
        subtitle: "Проспал? Выкручивайся!"
    },
    locations: [
        {
            id: "loc_entrance",
            name: "Проходная",
            npcName: "Охранник Василич",
            npcEmoji: "👮",
            dialog: "Молодой человек, у вас пропуск просрочен на три дня. И что мне с вами делать?",
            choices: [
                { text: "Я новый уборщик. Испытательный срок, еще не оформили.", chance: 80, successText: "А, ну тогда проходите. Только халат на вахте возьмите.", failText: "Какой уборщик? У нас клининг по пятницам. Не морочьте голову." },
                { text: "Я дух этого офиса. Пропустите, пока я не разгневался.", chance: 30, successText: "Господи Иисусе... Проходите, только не проклинайте!", failText: "Щас я полицию вызову. Дух он, понимаешь..." },
                { text: "О, смотрите — там ваш начальник идёт!", chance: 50, successText: "Где?! А, чёрт... Ладно, проходите, пока я добрый.", failText: "Мой начальник в отпуске уже неделю. Не прокатило." }
            ],
            minigame: { type: "swipe", time: 2.5, itemEmoji: "🪪", targetEmoji: "🎯", successText: "Вы ловко стащили гостевой бейдж! Путь свободен!", failText: "Василич заметил. «А ну пошёл вон!»" }
        },
        {
            id: "loc_openspace",
            name: "Опенспейс",
            npcName: "Коллега Оля",
            npcEmoji: "👩‍💼",
            dialog: "О, явился! А мы думали, ты уволился. Шеф тебя с самого утра ищет. Что ему передать?",
            choices: [
                { text: "Скажи, я был у стоматолога. Вырывали зуб мудрости.", chance: 70, successText: "Ой, бедненький... Ладно, прикрою. Но с тебя кофе.", failText: "А почему тогда говоришь без акцента? Врёшь ты всё!" },
                { text: "Я не он. Я его брат-близнец. Он заболел, я вместо него.", chance: 40, successText: "Ой... А вы похожи. Ну ладно, передам.", failText: "Какой близнец? Ты вчера в этом же пиджаке был! ШЕ-Е-ЕФ!" },
                { text: "Передай, что я решал вопрос с налоговой. Который он сам профукал.", chance: 60, successText: "Ого, смело. Уважаю. Проходи, я ничего не видела.", failText: "Налоговая? А почему у тебя подушка на лице отпечаталась?" }
            ],
            minigame: { type: "drag", time: 5, successText: "Вы проскользнули через опенспейс как ниндзя.", failText: "Из переговорки вышел Шеф. «Так-так-так...»" }
        },
        {
            id: "loc_boss",
            name: "Кабинет шефа",
            npcName: "Шеф Виктор Петрович",
            npcEmoji: "👔",
            dialog: "Так. Время — почти одиннадцать. Ты опоздал на два с половиной часа. У тебя одна попытка объяснить, почему я не должен лишать тебя премии.",
            comboMode: true,
            reasons: [
                { id: "lift", text: "Лифт застрял..." },
                { id: "grandma", text: "Бабушка упала на переходе..." },
                { id: "pipe", text: "Трубу прорвало в квартире..." },
                { id: "classmate", text: "Встретил одноклассника-миллионера..." },
                { id: "aliens", text: "Меня похитили инопланетяне..." },
                { id: "traffic", text: "Пробка из-за кортежа президента..." }
            ],
            actions: [
                { id: "hero", text: "...и я героически вызывал МЧС!" },
                { id: "cpr", text: "...и я делал искусственное дыхание до приезда скорой!" },
                { id: "flood", text: "...и я перекрывал стояк вместе с соседями!" },
                { id: "job_offer", text: "...и он предложил мне работу, но я отказался!" },
                { id: "negotiations", text: "...и я вёл переговоры с их главнокомандующим!" },
                { id: "push", text: "...и я толкал машину три километра до заправки!" }
            ],
            successCombos: [
                ["lift", "hero"], ["grandma", "cpr"], ["pipe", "flood"],
                ["classmate", "job_offer"], ["aliens", "negotiations"], ["traffic", "push"]
            ],
            successText: "Ладно. Убедил. Но чтобы больше такого не было. Иди работай.",
            failText: "Это самая бредовая отмазка, которую я слышал за 15 лет. Премии не будет."
        }
    ]
};

// ==================== СОСТОЯНИЕ ИГРЫ ====================
const state = {
    locationIndex: 0,
    playerName: "Аноним",
    path: [],
    result: null,
    failedLocation: null,
    chosenReason: null,
    chosenAction: null,
    comboReasonText: "",
    comboActionText: "",
    startTime: Date.now()
};

// ==================== TELEGRAM ====================
const tg = window.Telegram.WebApp;
tg.ready();
tg.MainButton.hide();

// Пробуем получить имя из Telegram
if (tg.initDataUnsafe && tg.initDataUnsafe.user) {
    state.playerName = tg.initDataUnsafe.user.first_name || "Аноним";
}

// ==================== DOM-ЭЛЕМЕНТЫ ====================
const screens = {
    start: document.getElementById('start-screen'),
    game: document.getElementById('game-screen'),
    result: document.getElementById('result-screen')
};

const elements = {
    locationName: document.getElementById('location-name'),
    locationProgress: document.getElementById('location-progress'),
    npcSprite: document.getElementById('npc-sprite'),
    npcName: document.getElementById('npc-name'),
    dialogText: document.getElementById('dialog-text'),
    choicesContainer: document.getElementById('choices-container'),
    comboContainer: document.getElementById('combo-container'),
    resultEmoji: document.getElementById('result-emoji'),
    resultTitle: document.getElementById('result-title'),
    resultText: document.getElementById('result-text'),
    memePreview: document.getElementById('meme-preview'),
    minigameOverlay: document.getElementById('minigame-overlay'),
    minigameTimer: document.getElementById('minigame-timer'),
    minigameArea: document.getElementById('minigame-area'),
};

// ==================== НАВИГАЦИЯ ====================
function showScreen(screenName) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[screenName].classList.add('active');
}

// ==================== ИГРОВОЙ ЦИКЛ ====================
function startGame() {
    state.locationIndex = 0;
    state.path = [];
    state.result = null;
    state.failedLocation = null;
    state.chosenReason = null;
    state.chosenAction = null;
    state.comboReasonText = "";
    state.comboActionText = "";
    state.startTime = Date.now();
    showScreen('game');
    showLocation(0);
}

function showLocation(index) {
    const loc = SEASON_CONFIG.locations[index];
    state.locationIndex = index;

    elements.locationName.textContent = loc.name;
    elements.locationProgress.textContent = `${index + 1}/${SEASON_CONFIG.locations.length}`;
    elements.npcSprite.textContent = loc.npcEmoji;
    elements.npcName.textContent = loc.npcName;
    elements.dialogText.textContent = loc.dialog;

    // Прячем всё
    elements.choicesContainer.innerHTML = '';
    elements.choicesContainer.style.display = 'none';
    elements.comboContainer.innerHTML = '';
    elements.comboContainer.style.display = 'none';

    if (loc.comboMode) {
        renderComboMode(loc);
    } else {
        renderChoices(loc);
    }
}

function renderChoices(loc) {
    elements.choicesContainer.style.display = 'flex';
    loc.choices.forEach((choice, i) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.textContent = choice.text;
        btn.addEventListener('click', () => handleChoice(i));
        elements.choicesContainer.appendChild(btn);
    });
}

function renderComboMode(loc) {
    elements.choicesContainer.style.display = 'none';
    elements.comboContainer.style.display = 'block';
    elements.comboContainer.innerHTML = '';
    
    state.chosenReason = null;
    state.chosenAction = null;
    state.comboReasonText = "";
    state.comboActionText = "";

    // ====== ПРИЧИНЫ ======
    const reasonSection = document.createElement('div');
    reasonSection.className = 'combo-section';
    
    const reasonTitle = document.createElement('h3');
    reasonTitle.textContent = '1. Выбери причину опоздания:';
    reasonSection.appendChild(reasonTitle);
    
    const reasonButtons = document.createElement('div');
    reasonButtons.className = 'combo-buttons';
    
    loc.reasons.forEach(r => {
        const btn = document.createElement('button');
        btn.className = 'combo-btn reason-btn';
        btn.textContent = r.text;
        btn.dataset.reason = r.id;
        btn.dataset.text = r.text;
        
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Снимаем выделение со всех причин
            reasonButtons.querySelectorAll('.reason-btn').forEach(b => b.classList.remove('selected'));
            // Выделяем эту
            this.classList.add('selected');
            state.chosenReason = this.dataset.reason;
            state.comboReasonText = this.dataset.text;
            checkComboReady();
            
            // Скроллим к действиям
            setTimeout(() => {
                actionTitle.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        });
        
        reasonButtons.appendChild(btn);
    });
    
    reasonSection.appendChild(reasonButtons);
    elements.comboContainer.appendChild(reasonSection);

    // ====== ДЕЙСТВИЯ ======
    const actionSection = document.createElement('div');
    actionSection.className = 'combo-section';
    
    const actionTitle = document.createElement('h3');
    actionTitle.textContent = '2. Выбери, что ты делал:';
    actionSection.appendChild(actionTitle);
    
    const actionButtons = document.createElement('div');
    actionButtons.className = 'combo-buttons';
    
    loc.actions.forEach(a => {
        const btn = document.createElement('button');
        btn.className = 'combo-btn action-btn';
        btn.textContent = a.text;
        btn.dataset.action = a.id;
        btn.dataset.text = a.text;
        
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            // Снимаем выделение со всех действий
            actionButtons.querySelectorAll('.action-btn').forEach(b => b.classList.remove('selected'));
            // Выделяем это
            this.classList.add('selected');
            state.chosenAction = this.dataset.action;
            state.comboActionText = this.dataset.text;
            checkComboReady();
        });
        
        actionButtons.appendChild(btn);
    });
    
    actionSection.appendChild(actionButtons);
    elements.comboContainer.appendChild(actionSection);

    // ====== КНОПКА ОТПРАВКИ ======
    const submitBtn = document.createElement('button');
    submitBtn.className = 'submit-combo-btn';
    submitBtn.id = 'submit-combo';
    submitBtn.textContent = '🚀 Отправить оправдание';
    submitBtn.disabled = true;
    
    submitBtn.addEventListener('click', function(e) {
        e.preventDefault();
        e.stopPropagation();
        if (!submitBtn.disabled) {
            submitCombo();
        }
    });
    
    elements.comboContainer.appendChild(submitBtn);
    
    // Прокручиваем скролл-область вверх
    const scrollArea = document.getElementById('game-scroll');
    if (scrollArea) {
        scrollArea.scrollTop = 0;
    }
}

function checkComboReady() {
    const btn = document.getElementById('submit-combo');
    if (btn) {
        btn.disabled = !(state.chosenReason && state.chosenAction);
        if (!btn.disabled) {
            btn.textContent = '🚀 Отправить оправдание';
            btn.style.opacity = '1';
            // Подсвечиваем кнопку
            btn.style.animation = 'pulse 0.5s ease-in-out';
            setTimeout(() => { btn.style.animation = ''; }, 500);
        }
    }
}

function submitCombo() {
    if (!state.chosenReason || !state.chosenAction) return;

    const loc = SEASON_CONFIG.locations[state.locationIndex];
    const isSuccess = loc.successCombos.some(c => c[0] === state.chosenReason && c[1] === state.chosenAction);

    if (isSuccess) {
        showDialog(loc.successText, () => {
            state.result = 'full_win';
            finishGame();
        });
    } else {
        state.result = 'partial_win';
        showDialog(loc.failText, finishGame);
    }
}

function handleChoice(choiceIndex) {
    const loc = SEASON_CONFIG.locations[state.locationIndex];
    const choice = loc.choices[choiceIndex];
    state.path.push(`choice_${choiceIndex}`);

    const success = Math.random() * 100 <= choice.chance;

    if (success) {
        // Успех — идём дальше или побеждаем
        if (state.locationIndex < SEASON_CONFIG.locations.length - 1) {
            showDialog(choice.successText, () => showLocation(state.locationIndex + 1));
        } else {
            state.result = 'full_win';
            showDialog(choice.successText, finishGame);
        }
    } else {
        // Провал — показываем текст, потом мини-игру
        showDialog(choice.failText, () => startMinigame());
    }
}

function showDialog(text, callback) {
    elements.dialogText.textContent = text;
    elements.choicesContainer.style.display = 'none';
    elements.comboContainer.style.display = 'none';

    // Ждём 1.5 секунды и вызываем callback
    setTimeout(() => {
        if (callback) callback();
    }, 1500);
}

// ==================== МИНИ-ИГРЫ ====================
function startMinigame() {
    const loc = SEASON_CONFIG.locations[state.locationIndex];
    const mg = loc.minigame;

    elements.minigameOverlay.style.display = 'flex';
    elements.minigameTimer.textContent = mg.time.toFixed(1);
    elements.minigameArea.innerHTML = '';

    if (mg.type === 'swipe') {
        initSwipeGame(mg);
    } else if (mg.type === 'drag') {
        initDragGame(mg);
    }

    let timeLeft = mg.time;
    const timerInterval = setInterval(() => {
        timeLeft -= 0.1;
        elements.minigameTimer.textContent = Math.max(0, timeLeft).toFixed(1);
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            endMinigame(false);
        }
    }, 100);

    // Сохраняем интервал для очистки
    elements.minigameOverlay._timerInterval = timerInterval;
}

function initSwipeGame(mg) {
    elements.minigameArea.innerHTML = `
        <div class="swipe-item" id="swipe-item">${mg.itemEmoji}</div>
        <div class="swipe-target" id="swipe-target">${mg.targetEmoji}</div>
    `;

    const item = document.getElementById('swipe-item');
    const target = document.getElementById('swipe-target');
    let isDragging = false;
    let startX = 0, startY = 0;

    const onDown = (e) => {
        isDragging = true;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        startX = clientX - item.offsetLeft;
        startY = clientY - item.offsetTop;
        e.preventDefault();
    };

    const onMove = (e) => {
        if (!isDragging) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        item.style.left = (clientX - startX) + 'px';
        item.style.top = (clientY - startY) + 'px';

        // Проверка попадания в цель
        const tr = target.getBoundingClientRect();
        const ir = item.getBoundingClientRect();
        if (ir.left > tr.left - 40 && ir.right < tr.right + 40 &&
            ir.top > tr.top - 40 && ir.bottom < tr.bottom + 40) {
            endMinigame(true);
        }
        e.preventDefault();
    };

    const onUp = () => { isDragging = false; };

    item.addEventListener('pointerdown', onDown);
    item.addEventListener('pointermove', onMove);
    item.addEventListener('pointerup', onUp);
    item.addEventListener('pointerleave', onUp);
    item.addEventListener('touchstart', onDown, { passive: false });
    item.addEventListener('touchmove', onMove, { passive: false });
    item.addEventListener('touchend', onUp);
}

function initDragGame(mg) {
    // Создаём опасные зоны
    let dangerHTML = '<div class="danger-zones">';
    for (let i = 0; i < 5; i++) {
        const left = Math.random() * 70 + 15;
        const top = Math.random() * 70 + 15;
        dangerHTML += `<div class="danger-zone" style="left:${left}%;top:${top}%;">⚠️</div>`;
    }
    dangerHTML += '</div>';

    elements.minigameArea.innerHTML = `
        ${dangerHTML}
        <div class="drag-character" id="drag-character">🏃</div>
        <div class="drag-exit" id="drag-exit">🚪</div>
    `;

    const character = document.getElementById('drag-character');
    const exit = document.getElementById('drag-exit');
    const dangers = elements.minigameArea.querySelectorAll('.danger-zone');
    let isDragging = false;
    let startX = 0, startY = 0;

    const onDown = (e) => {
        isDragging = true;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        startX = clientX - character.offsetLeft;
        startY = clientY - character.offsetTop;
        e.preventDefault();
    };

    const onMove = (e) => {
        if (!isDragging) return;
        const clientX = e.touches ? e.touches[0].clientX : e.clientX;
        const clientY = e.touches ? e.touches[0].clientY : e.clientY;
        character.style.left = (clientX - startX) + 'px';
        character.style.top = (clientY - startY) + 'px';

        // Проверка столкновения с опасными зонами
        const cr = character.getBoundingClientRect();
        dangers.forEach(d => {
            const dr = d.getBoundingClientRect();
            if (cr.left < dr.right && cr.right > dr.left &&
                cr.top < dr.bottom && cr.bottom > dr.top) {
                endMinigame(false);
            }
        });

        // Проверка выхода
        const er = exit.getBoundingClientRect();
        if (cr.left < er.right && cr.right > er.left &&
            cr.top < er.bottom && cr.bottom > er.top) {
            endMinigame(true);
        }
        e.preventDefault();
    };

    const onUp = () => { isDragging = false; };

    character.addEventListener('pointerdown', onDown);
    character.addEventListener('pointermove', onMove);
    character.addEventListener('pointerup', onUp);
    character.addEventListener('touchstart', onDown, { passive: false });
    character.addEventListener('touchmove', onMove, { passive: false });
    character.addEventListener('touchend', onUp);
}

function endMinigame(success) {
    // Очищаем таймер
    if (elements.minigameOverlay._timerInterval) {
        clearInterval(elements.minigameOverlay._timerInterval);
    }
    elements.minigameOverlay.style.display = 'none';
    elements.minigameArea.innerHTML = '';

    const loc = SEASON_CONFIG.locations[state.locationIndex];
    const mg = loc.minigame;

    if (success) {
        // Успех в мини-игре — идём дальше
        if (state.locationIndex < SEASON_CONFIG.locations.length - 1) {
            showDialog(mg.successText, () => showLocation(state.locationIndex + 1));
        } else {
            state.result = 'full_win';
            showDialog(mg.successText, finishGame);
        }
    } else {
        // Провал в мини-игре
        state.failedLocation = loc.name;
        state.result = state.locationIndex === 0 ? 'speedrun' : 'lose';
        showDialog(mg.failText, finishGame);
    }
}

// ==================== ФИНАЛ И ГЕНЕРАЦИЯ МЕМА ====================
function finishGame() {
    const timeSpent = Math.floor((Date.now() - state.startTime) / 1000);
    const memeDataUrl = generateMeme();

    // Показываем результат
    const resultData = {
        'full_win': { emoji: '🏆', title: 'ПОБЕДА!' },
        'partial_win': { emoji: '😅', title: 'ПОЧТИ ПОБЕДА' },
        'lose': { emoji: '💀', title: 'ПРОВАЛ' },
        'speedrun': { emoji: '⚡', title: 'СКОРОСТНОЙ ПРОВАЛ' }
    };

    const rd = resultData[state.result] || resultData['lose'];
    elements.resultEmoji.textContent = rd.emoji;
    elements.resultTitle.textContent = rd.title;
    elements.resultText.textContent = getResultText();
    elements.memePreview.src = memeDataUrl;

    showScreen('result');

    // Сохраняем мем для отправки
    elements.memePreview._memeDataUrl = memeDataUrl;
}

function getResultText() {
    const quotes = {
        'full_win': `«И ОН ПОВЕРИЛ, КАРЛ! Я ГЕНИЙ!»\n\nШеф поверил. Ты на рабочем месте. Премия твоя.\nВремя: ${Math.floor((Date.now() - state.startTime) / 1000)} сек.`,
        'partial_win': `«НУ КТО ТАК ДЕЛАЕТ, КАРЛ?»\n\nДошёл до шефа, но премию не вернули.\nПричина: ${state.comboReasonText}\nДействие: ${state.comboActionText}`,
        'lose': `«УВОЛИЛИ, КАРЛ... УВОЛИЛИ...»\n\nПровал на этапе: ${state.failedLocation}`,
        'speedrun': `«СКОРОСТЬ — МОЁ ВТОРОЕ ИМЯ, КАРЛ!»\n\nВылетел на проходной за рекордное время.`
    };
    return quotes[state.result] || '';
}

function generateMeme() {
    const canvas = document.getElementById('meme-canvas');
    const ctx = canvas.getContext('2d');

    // Определяем цвет фона
    const bgColors = {
        'full_win': '#2ecc71',
        'partial_win': '#f39c12',
        'lose': '#e74c3c',
        'speedrun': '#c0392b'
    };

    ctx.fillStyle = bgColors[state.result] || '#333';
    ctx.fillRect(0, 0, 800, 600);

    // Рамка
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 8;
    ctx.strokeRect(15, 15, 770, 570);

    // Заголовок
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px Arial, sans-serif';
    ctx.textAlign = 'center';

    const titles = {
        'full_win': 'ПОБЕДА!',
        'partial_win': 'ПОЧТИ ПОБЕДА',
        'lose': 'ПРОВАЛ',
        'speedrun': 'СКОРОСТНОЙ ПРОВАЛ'
    };
    ctx.fillText(titles[state.result] || '', 400, 80);

    // Текст мема
    const memeText = getMemeText();
    ctx.font = 'bold 26px Arial, sans-serif';
    const lines = memeText.split('\n');
    let y = 200;
    lines.forEach(line => {
        ctx.fillText(line, 400, y);
        y += 60;
    });

    // Подпись
    ctx.font = '18px Arial, sans-serif';
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillText('@office_quest_bot • t.me/office_quest_bot', 400, 560);

    return canvas.toDataURL('image/jpeg', 0.85);
}

function getMemeText() {
    if (state.result === 'full_win') {
        return `${state.playerName.toUpperCase()}\nОПОЗДАЛ НА 2 ЧАСА\nНО ВЫКРУТИЛСЯ!\n\n«Я ГЕНИЙ, КАРЛ!»`;
    } else if (state.result === 'partial_win') {
        return `${state.playerName.toUpperCase()}\nДОШЁЛ ДО ШЕФА\nНО ОБЛАЖАЛСЯ\n\n«НУ КТО ТАК ДЕЛАЕТ, КАРЛ?»`;
    } else if (state.result === 'speedrun') {
        return `${state.playerName.toUpperCase()}\nВЫЛЕТЕЛ ЗА 2 СЕКУНДЫ\n\n«СКОРОСТЬ — МОЁ ВСЁ, КАРЛ!»`;
    } else {
        return `${state.playerName.toUpperCase()}\nПЫТАЛСЯ ОПОЗДАТЬ\nПРОВАЛ: ${(state.failedLocation || '').toUpperCase()}\n\n«УВОЛИЛИ, КАРЛ...»`;
    }
}

function sendResult() {
    const memeDataUrl = elements.memePreview._memeDataUrl || generateMeme();

    const data = {
        userId: tg.initDataUnsafe?.user?.id || 0,
        season: 1,
        result: state.result,
        path: state.path,
        timeSpent: Math.floor((Date.now() - state.startTime) / 1000),
        funnyQuote: getResultText().split('\n')[0] || '',
        memeImage: memeDataUrl
    };

    tg.sendData(JSON.stringify(data));
}

// ==================== ОБРАБОТЧИКИ КНОПОК ====================
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);
document.getElementById('send-btn').addEventListener('click', sendResult);

// ==================== СТАРТ ====================
showScreen('start');