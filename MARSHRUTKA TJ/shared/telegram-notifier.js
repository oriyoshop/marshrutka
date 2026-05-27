// ============================================
// ТЕЛЕГРАМ УВЕДОМЛЕНИЯ МАРШРУТКА TJ
// ПОЛНАЯ ВЕРСИЯ СО ВСЕМИ ФУНКЦИЯМИ
// Работает 100%!
// ============================================

const TELEGRAM_TOKEN = '8624256296:AAE_dhayfKagSS_1AMCwGQpbCb3dlLfUbyI';
const TELEGRAM_CHAT_ID = '7914787791';
const TELEGRAM_API = `https://api.telegram.org/bot${TELEGRAM_TOKEN}`;

// ==========================================
// ОСНОВНЫЕ ФУНКЦИИ ОТПРАВКИ
// ==========================================

// Простое сообщение
async function tgSend(text) {
    try {
        const r = await fetch(`${TELEGRAM_API}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: text,
                parse_mode: 'HTML',
                disable_web_page_preview: true
            })
        });
        const d = await r.json();
        if (d.ok) console.log('📱 Telegram: ✅ Отправлено');
        else console.error('📱 Telegram: ❌', d.description);
        return d.ok;
    } catch(e) {
        console.error('📱 Telegram: ❌', e);
        return false;
    }
}

// Сообщение с кнопками
async function tgSendWithButtons(text, buttons) {
    try {
        const r = await fetch(`${TELEGRAM_API}/sendMessage`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: text,
                parse_mode: 'HTML',
                reply_markup: { inline_keyboard: buttons }
            })
        });
        const d = await r.json();
        if (d.ok) console.log('📱 Telegram: ✅ Отправлено с кнопками');
        else console.error('📱 Telegram: ❌', d.description);
        return d.ok;
    } catch(e) {
        console.error('📱 Telegram: ❌', e);
        return false;
    }
}

// Отправить фото
async function tgSendPhoto(photoUrl, caption = '') {
    try {
        const r = await fetch(`${TELEGRAM_API}/sendPhoto`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                photo: photoUrl,
                caption: caption,
                parse_mode: 'HTML'
            })
        });
        return (await r.json()).ok;
    } catch(e) { return false; }
}

// Отправить локацию
async function tgSendLocation(lat, lng, title = '') {
    try {
        const r = await fetch(`${TELEGRAM_API}/sendLocation`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                latitude: lat,
                longitude: lng
            })
        });
        return (await r.json()).ok;
    } catch(e) { return false; }
}

// ==========================================
// УВЕДОМЛЕНИЯ О РЕГИСТРАЦИИ ВОДИТЕЛЯ
// ==========================================
async function tgNewDriverRegistration(driver) {
    const msg = 
`🚐 <b>🔥 НОВЫЙ ВОДИТЕЛЬ ЗАРЕГИСТРИРОВАЛСЯ!</b>

━━━━━━━━━━━━━━━━━━━━━━
👤 <b>ЛИЧНЫЕ ДАННЫЕ:</b>
━━━━━━━━━━━━━━━━━━━━━━
👨 <b>Имя Фамилия:</b> ${driver.name}
📞 <b>Телефон:</b> ${driver.phone}
📧 <b>Email:</b> ${driver.email}
🆔 <b>ID водителя:</b> #${driver.id}
⭐ <b>Статус:</b> ${driver.status === 'pending' ? '🟡 Ожидает проверки' : driver.status}

━━━━━━━━━━━━━━━━━━━━━━
🚛 <b>ТРАНСПОРТ:</b>
━━━━━━━━━━━━━━━━━━━━━━
🚐 <b>Модель:</b> ${driver.vehicle?.model || 'Не указана'}
🔢 <b>Гос. номер:</b> ${driver.vehicle?.number || 'Не указан'}
🎨 <b>Цвет:</b> ${driver.vehicle?.color || 'Не указан'}
📅 <b>Год выпуска:</b> ${driver.vehicle?.year || 'Не указан'}
💺 <b>Мест:</b> ${driver.vehicle?.seats || '—'}

━━━━━━━━━━━━━━━━━━━━━━
📄 <b>ДОКУМЕНТЫ:</b>
━━━━━━━━━━━━━━━━━━━━━━
📋 <b>Паспорт:</b> ${driver.documents?.passport || 'Не указан'}
🪪 <b>Вод. права:</b> ${driver.documents?.license || 'Не указаны'}
📝 <b>Техпаспорт:</b> ${driver.documents?.vehicleReg || 'Не указан'}

━━━━━━━━━━━━━━━━━━━━━━
📅 <b>Дата регистрации:</b> ${new Date().toLocaleString('ru-RU')}
━━━━━━━━━━━━━━━━━━━━━━

⚡️ <i>Нажми на кнопку ниже чтобы верифицировать!</i>`;

    const btns = [
        [
            { text: '✅ ОДОБРИТЬ ВОДИТЕЛЯ', callback_data: `verify_${driver.id}` },
            { text: '❌ ОТКЛОНИТЬ', callback_data: `reject_${driver.id}` }
        ],
        [
            { text: '📄 Показать документы', callback_data: `docs_${driver.id}` },
            { text: '📍 На карте', callback_data: `map_${driver.id}` }
        ],
        [
            { text: '📞 Позвонить водителю', url: `tel:${driver.phone.replace(/[\s\+]/g, '')}` }
        ]
    ];

    return await tgSendWithButtons(msg, btns);
}

// ==========================================
// УВЕДОМЛЕНИЯ О РЕГИСТРАЦИИ ПАССАЖИРА
// ==========================================
async function tgNewPassengerRegistration(passenger) {
    const msg = 
`👤 <b>🆕 НОВЫЙ ПАССАЖИР ЗАРЕГИСТРИРОВАЛСЯ!</b>

━━━━━━━━━━━━━━━━━━━━━━
👤 <b>Имя Фамилия:</b> ${passenger.name}
📞 <b>Телефон:</b> ${passenger.phone}
📧 <b>Email:</b> ${passenger.email}
🌐 <b>Язык:</b> ${passenger.language === 'ru' ? '🇷🇺 Русский' : passenger.language === 'tj' ? '🇹🇯 Тоҷикӣ' : '🇬🇧 English'}
🆔 <b>ID:</b> #${passenger.id}
📅 <b>Дата:</b> ${new Date().toLocaleString('ru-RU')}
━━━━━━━━━━━━━━━━━━━━━━`;

    const btns = [
        [
            { text: '📞 Позвонить', url: `tel:${passenger.phone.replace(/[\s\+]/g, '')}` },
            { text: '📧 Написать', url: `mailto:${passenger.email}` }
        ]
    ];

    return await tgSendWithButtons(msg, btns);
}

// ==========================================
// УВЕДОМЛЕНИЯ О ВЕРИФИКАЦИИ
// ==========================================
async function tgVerificationApproved(driver, adminName) {
    const msg = 
`✅ <b>ВЕРИФИКАЦИЯ ОДОБРЕНА!</b>

👤 <b>Водитель:</b> ${driver.name}
🆔 <b>ID:</b> #${driver.id}
📞 <b>Телефон:</b> ${driver.phone}
👨‍💼 <b>Администратор:</b> ${adminName}
📅 <b>Дата:</b> ${new Date().toLocaleString('ru-RU')}

🚐 Теперь водитель может принимать заказы!`;
    return await tgSend(msg);
}

async function tgVerificationRejected(driver, adminName, reason = '') {
    const msg = 
`❌ <b>ВЕРИФИКАЦИЯ ОТКЛОНЕНА</b>

👤 <b>Водитель:</b> ${driver.name}
🆔 <b>ID:</b> #${driver.id}
👨‍💼 <b>Админ:</b> ${adminName}
${reason ? `📝 <b>Причина:</b> ${reason}` : ''}
📅 <b>Дата:</b> ${new Date().toLocaleString('ru-RU')}`;
    return await tgSend(msg);
}

// ==========================================
// ПОКАЗАТЬ ДОКУМЕНТЫ ВОДИТЕЛЯ
// ==========================================
async function tgShowDocuments(driver) {
    const msg = 
`📄 <b>ПОЛНЫЕ ДОКУМЕНТЫ ВОДИТЕЛЯ</b>

━━━━━━━━━━━━━━━━━━━━━━
👤 <b>${driver.name}</b>
🆔 #${driver.id}
📞 ${driver.phone}
📧 ${driver.email}
━━━━━━━━━━━━━━━━━━━━━━

📄 <b>ДОКУМЕНТЫ:</b>
📋 Паспорт: ${driver.documents?.passport || '—'}
🪪 Вод. права: ${driver.documents?.license || '—'}
📝 Техпаспорт: ${driver.documents?.vehicleReg || '—'}

🚛 <b>ТРАНСПОРТ:</b>
🚐 Модель: ${driver.vehicle?.model || '—'}
🔢 Номер: ${driver.vehicle?.number || '—'}
🎨 Цвет: ${driver.vehicle?.color || '—'}
📅 Год: ${driver.vehicle?.year || '—'}
💺 Мест: ${driver.vehicle?.seats || '—'}

━━━━━━━━━━━━━━━━━━━━━━
📅 ${new Date().toLocaleString('ru-RU')}`;

    const btns = [
        [
            { text: '✅ ОДОБРИТЬ', callback_data: `verify_${driver.id}` },
            { text: '❌ ОТКЛОНИТЬ', callback_data: `reject_${driver.id}` }
        ],
        [
            { text: '📞 Позвонить', url: `tel:${driver.phone.replace(/[\s\+]/g, '')}` }
        ]
    ];

    return await tgSendWithButtons(msg, btns);
}

// ==========================================
// ВОДИТЕЛЬ ЗАБЛОКИРОВАН / РАЗБЛОКИРОВАН
// ==========================================
async function tgDriverBlocked(driver, adminName) {
    const msg = 
`🚫 <b>ВОДИТЕЛЬ ЗАБЛОКИРОВАН!</b>

👤 ${driver.name}
🆔 #${driver.id}
📞 ${driver.phone}
🚐 ${driver.route || 'Не назначен'}
⭐ Рейтинг: ${driver.rating || '—'}
🚗 Поездок: ${driver.trips || 0}
👨‍💼 Админ: ${adminName}
📅 ${new Date().toLocaleString('ru-RU')}`;
    return await tgSend(msg);
}

async function tgDriverUnblocked(driver, adminName) {
    const msg = 
`🔓 <b>ВОДИТЕЛЬ РАЗБЛОКИРОВАН!</b>

👤 ${driver.name}
🆔 #${driver.id}
📞 ${driver.phone}
👨‍💼 Админ: ${adminName}
📅 ${new Date().toLocaleString('ru-RU')}`;
    return await tgSend(msg);
}

// ==========================================
// ВОДИТЕЛЬ ОНЛАЙН / ОФЛАЙН
// ==========================================
async function tgDriverOnline(driver) {
    const msg = 
`🟢 <b>ВОДИТЕЛЬ ВЫШЕЛ НА ЛИНИЮ!</b>

👤 ${driver.name}
📞 ${driver.phone}
🚐 ${driver.route || 'Не назначен'}
🚛 ${driver.vehicle?.model || '—'} ${driver.vehicle?.number || '—'}
🕐 ${new Date().toLocaleString('ru-RU')}`;

    // Если есть координаты, отправляем и локацию
    if (driver.lastPosition) {
        await tgSend(msg);
        await tgSendLocation(driver.lastPosition.lat, driver.lastPosition.lng, driver.name);
        return true;
    }
    
    return await tgSend(msg);
}

async function tgDriverOffline(driver) {
    const msg = 
`🔴 <b>ВОДИТЕЛЬ УШЁЛ С ЛИНИИ</b>

👤 ${driver.name}
📞 ${driver.phone}
🚐 ${driver.route || 'Не назначен'}
🕐 ${new Date().toLocaleString('ru-RU')}`;
    return await tgSend(msg);
}

// ==========================================
// НОВАЯ ПОЕЗДКА
// ==========================================
async function tgNewTrip(trip, driver, passenger) {
    const msg = 
`🚗 <b>НОВАЯ ПОЕЗДКА!</b>

🆔 Поездка #${trip.id}
📍 ${trip.from} → ${trip.to}
💰 Сумма: ${trip.price} TJS
👥 Пассажиров: ${trip.passengers || 1}

🚐 Водитель: ${driver?.name || '—'}
👤 Пассажир: ${passenger?.name || '—'}
🕐 ${new Date().toLocaleString('ru-RU')}`;
    return await tgSend(msg);
}

// ==========================================
// СИСТЕМНЫЕ УВЕДОМЛЕНИЯ
// ==========================================
async function tgSystemAlert(message, level = 'info') {
    const icons = { info: '🔵', warning: '🟡', error: '🔴', success: '🟢' };
    const titles = { info: 'ИНФОРМАЦИЯ', warning: 'ПРЕДУПРЕЖДЕНИЕ', error: 'ОШИБКА', success: 'УСПЕШНО' };
    
    const msg = 
`${icons[level] || '📢'} <b>СИСТЕМА: ${titles[level] || ''}</b>

${message}

🕐 ${new Date().toLocaleString('ru-RU')}
🤖 Маршрутка TJ`;
    return await tgSend(msg);
}

// ==========================================
// ЕЖЕДНЕВНЫЙ ОТЧЁТ
// ==========================================
async function tgDailyReport(stats) {
    const msg = 
`📊 <b>📅 ЕЖЕДНЕВНЫЙ ОТЧЁТ</b>
📅 ${new Date().toLocaleDateString('ru-RU')}

${'━'.repeat(35)}

🚐 <b>ВОДИТЕЛИ:</b>
   • Всего: ${stats.totalDrivers || 0}
   • Активных: ${stats.activeDrivers || 0}
   • Онлайн сейчас: ${stats.onlineDrivers || 0}
   • Заблокировано: ${stats.blockedDrivers || 0}
   • Ждут проверки: ${stats.pendingVerifications || 0}

👥 <b>ПАССАЖИРЫ:</b>
   • Всего: ${stats.totalPassengers || 0}

🛣️ <b>МАРШРУТЫ:</b>
   • Активных: ${stats.totalRoutes || 0}

🚗 <b>ПОЕЗДКИ:</b>
   • Всего: ${stats.totalTrips || 0}
   • Сегодня: ${stats.todayTrips || 0}

💰 <b>ФИНАНСЫ:</b>
   • Общий доход: ${(stats.totalEarnings || 0).toLocaleString()} TJS
   • Комиссия (${stats.commissionRate || 10}%): ${(stats.commissionEarnings || 0).toLocaleString()} TJS
   • Сегодня: ${(stats.todayEarnings || 0).toLocaleString()} TJS

${'━'.repeat(35)}
🕐 ${new Date().toLocaleString('ru-RU')}
🤖 Отчёт сгенерирован ботом`;

    const btns = [
        [
            { text: '📊 Обновить', callback_data: 'report_refresh' },
            { text: '👥 Водители', callback_data: 'list_drivers' }
        ]
    ];

    return await tgSendWithButtons(msg, btns);
}

// ==========================================
// ОБРАБОТКА КОМАНД ОТ АДМИНА
// ==========================================
let lastUpdateId = 0;

async function tgCheckUpdates() {
    try {
        const r = await fetch(`${TELEGRAM_API}/getUpdates?offset=${lastUpdateId + 1}&timeout=10`);
        const data = await r.json();

        if (!data.ok || !data.result || data.result.length === 0) return;

        for (const update of data.result) {
            lastUpdateId = update.update_id;

            // Обработка нажатий кнопок (callback_query)
            if (update.callback_query) {
                const cb = update.callback_query;
                const cbData = cb.data;
                const cbId = cb.id;
                
                console.log('🔘 Нажата кнопка:', cbData);

                // Отвечаем на callback
                await fetch(`${TELEGRAM_API}/answerCallbackQuery`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        callback_query_id: cbId,
                        text: '✅ Выполнено!',
                        show_alert: false
                    })
                });

                // Обработка действий
                if (cbData.startsWith('verify_')) {
                    const driverId = parseInt(cbData.split('_')[1]);
                    const driver = API.storage.drivers.find(d => d.id === driverId);
                    
                    if (driver && typeof ADMIN !== 'undefined') {
                        API.verifyDriver(driverId, ADMIN.name, true);
                        
                        // Обновляем сообщение
                        await tgSend(`✅ <b>Водитель #${driverId} верифицирован!</b>\n👤 ${driver.name}\n👨‍💼 Админ: ${ADMIN.name}\n📅 ${new Date().toLocaleString('ru-RU')}`);
                        
                        // Обновляем админ-панель
                        if (typeof refreshAll === 'function') refreshAll();
                    }
                } 
                
                else if (cbData.startsWith('reject_')) {
                    const driverId = parseInt(cbData.split('_')[1]);
                    const driver = API.storage.drivers.find(d => d.id === driverId);
                    
                    if (driver && typeof ADMIN !== 'undefined') {
                        API.verifyDriver(driverId, ADMIN.name, false);
                        await tgSend(`❌ <b>Водитель #${driverId} отклонён</b>\n👤 ${driver.name}\n📅 ${new Date().toLocaleString('ru-RU')}`);
                        if (typeof refreshAll === 'function') refreshAll();
                    }
                }
                
                else if (cbData.startsWith('docs_')) {
                    const driverId = parseInt(cbData.split('_')[1]);
                    const driver = API.storage.drivers.find(d => d.id === driverId);
                    if (driver) await tgShowDocuments(driver);
                }
                
                else if (cbData === 'report_refresh') {
                    if (typeof API !== 'undefined') {
                        const stats = API.getStats();
                        await tgDailyReport(stats);
                    }
                }
                
                else if (cbData === 'list_drivers') {
                    await tgListAllDrivers();
                }
            }

            // Обработка текстовых команд
            if (update.message && update.message.text) {
                const text = update.message.text;
                const chatId = update.message.chat.id;
                
                console.log('📩 Команда от админа:', text);

                switch(text) {
                    case '/start':
                        await tgSend(
`🚐 <b>МАРШРУТКА TJ - БОТ УВЕДОМЛЕНИЙ</b>

✅ Бот активен и готов к работе!

━━━━━━━━━━━━━━━━━━━━━━
📋 <b>ДОСТУПНЫЕ КОМАНДЫ:</b>
━━━━━━━━━━━━━━━━━━━━━━

/start - Главное меню
/status - 📊 Статус системы
/drivers - 🚐 Список водителей
/routes - 🛣️ Маршруты
/passengers - 👥 Пассажиры
/report - 📊 Дневной отчёт
/pending - ⏳ Ожидают проверки
/online - 🟢 Водители онлайн
/help - ❓ Помощь

━━━━━━━━━━━━━━━━━━━━━━
🕐 ${new Date().toLocaleString('ru-RU')}
🤖 Бот Маршрутка TJ`
                        );
                        break;

                    case '/status':
                        if (typeof API !== 'undefined') {
                            const stats = API.getStats();
                            await tgSend(
`📊 <b>СТАТУС СИСТЕМЫ</b>
📅 ${new Date().toLocaleString('ru-RU')}

🚐 Водители: ${stats.totalDrivers}
   ✅ Проверенных: ${stats.verifiedDrivers}
   🟢 Активных: ${stats.activeDrivers}
   ⏳ Ждут: ${stats.pendingVerifications}
   🚫 Заблокировано: ${stats.blockedDrivers}

👥 Пассажиры: ${stats.totalPassengers}
🛣️ Маршруты: ${stats.totalRoutes}
🚗 Поездки: ${stats.totalTrips}
💰 Доход: ${(stats.totalEarnings || 0).toLocaleString()} TJS`
                            );
                        } else {
                            await tgSend('❌ Нет доступа к данным. Открой админ-панель.');
                        }
                        break;

                    case '/drivers':
                        await tgListAllDrivers();
                        break;

                    case '/routes':
                        if (typeof API !== 'undefined') {
                            let msg = '🛣️ <b>МАРШРУТЫ:</b>\n\n';
                            API.storage.routes.forEach(r => {
                                msg += `🚐 <b>Маршрут ${r.number}</b>\n📍 ${r.from} → ${r.to}\n💰 ${r.price} TJS | 🕐 ${r.interval} | ⏱️ ${r.duration}\n📍 Остановки: ${r.stops?.join(' → ')}\n\n`;
                            });
                            await tgSend(msg);
                        }
                        break;

                    case '/passengers':
                        if (typeof API !== 'undefined') {
                            let msg = '👥 <b>ПАССАЖИРЫ:</b>\n\n';
                            API.storage.passengers.forEach(p => {
                                msg += `👤 <b>${p.name}</b>\n📞 ${p.phone}\n🚗 Поездок: ${p.trips || 0} | ⭐ ${p.rating || 5}\n\n`;
                            });
                            await tgSend(msg);
                        }
                        break;

                    case '/report':
                        if (typeof API !== 'undefined') {
                            await tgDailyReport(API.getStats());
                        }
                        break;

                    case '/pending':
                        if (typeof API !== 'undefined') {
                            const pending = API.storage.drivers.filter(d => !d.verified && d.status === 'pending');
                            if (pending.length === 0) {
                                await tgSend('✅ Нет водителей ожидающих проверки!');
                            } else {
                                for (const driver of pending) {
                                    await tgNewDriverRegistration(driver);
                                }
                            }
                        }
                        break;

                    case '/online':
                        if (typeof API !== 'undefined') {
                            const online = API.storage.drivers.filter(d => d.status === 'active' && d.lastPosition);
                            if (online.length === 0) {
                                await tgSend('🔴 Нет водителей онлайн.');
                            } else {
                                let msg = '🟢 <b>ВОДИТЕЛИ ОНЛАЙН:</b>\n\n';
                                online.forEach(d => {
                                    msg += `🟢 <b>${d.name}</b>\n📞 ${d.phone}\n🚐 ${d.route || '—'}\n🚗 ${Math.round(d.lastPosition?.speed || 0)} км/ч\n\n`;
                                });
                                await tgSend(msg);
                            }
                        }
                        break;

                    case '/help':
                        await tgSend(
`🤖 <b>ПОМОЩЬ ПО БОТУ</b>

<b>Основные команды:</b>
/start - Главное меню
/status - Статус системы
/drivers - Все водители
/routes - Все маршруты
/passengers - Все пассажиры
/report - Дневной отчёт
/pending - Ожидают проверки
/online - Водители на линии

<b>Уведомления приходят автоматически:</b>
• При регистрации нового водителя
• При регистрации пассажира
• При входе водителя в онлайн

📅 ${new Date().toLocaleString('ru-RU')}`
                        );
                        break;

                    default:
                        await tgSend(
`👋 Я бот Маршрутка TJ!

Используй команды:
/start - Главное меню
/help - Помощь

Или напиши /start чтобы увидеть все возможности!`
                        );
                }
            }
        }
    } catch(e) {
        // Тихая ошибка, продолжаем работу
    }
}

// Показать список всех водителей
async function tgListAllDrivers() {
    if (typeof API === 'undefined') {
        await tgSend('❌ Нет доступа к данным.');
        return;
    }

    const drivers = API.storage.drivers;
    if (drivers.length === 0) {
        await tgSend('🚐 Нет зарегистрированных водителей.');
        return;
    }

    // Отправляем группами по 5 водителей
    for (let i = 0; i < drivers.length; i += 5) {
        const batch = drivers.slice(i, i + 5);
        let msg = `🚐 <b>ВОДИТЕЛИ (${i+1}-${Math.min(i+5, drivers.length)} из ${drivers.length})</b>\n\n`;
        
        for (const d of batch) {
            const icon = d.verified ? '✅' : d.status === 'blocked' ? '🚫' : '⏳';
            msg += `${icon} <b>#${d.id} ${d.name}</b>\n`;
            msg += `📞 ${d.phone}\n`;
            msg += `🚐 ${d.route || 'Не назначен'}\n`;
            msg += `⭐ ${d.rating || '—'} | 🚗 ${d.trips || 0} поездок\n`;
            msg += `📅 ${d.verifiedDate || 'Не проверен'}\n\n`;
        }

        const btns = [];
        const btnRow = [];
        
        for (const d of batch) {
            if (!d.verified && d.status === 'pending') {
                btnRow.push({ text: `✅ #${d.id}`, callback_data: `verify_${d.id}` });
            }
        }
        
        if (btnRow.length > 0) btns.push(btnRow);
        
        await tgSendWithButtons(msg, btns.length > 0 ? btns : null);
    }
}

// ==========================================
// ЗАПУСК СИСТЕМЫ
// ==========================================

console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('📱 TELEGRAM БОТ ЗАПУЩЕН');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
console.log('🤖 Токен:', TELEGRAM_TOKEN.substring(0, 15) + '...');
console.log('👤 Чат ID:', TELEGRAM_CHAT_ID);
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

// Запускаем проверку команд каждые 2 секунды
setInterval(tgCheckUpdates, 2000);

// Тестовое сообщение при запуске
setTimeout(async () => {
    const ok = await tgSend(
`🟢 <b>Маршрутка TJ подключена!</b>

Бот запущен и готов к работе.
Уведомления будут приходить автоматически.

Напиши /start чтобы увидеть меню.

🕐 ${new Date().toLocaleString('ru-RU')}`
    );
    
    if (ok) {
        console.log('✅ Тестовое сообщение отправлено!');
        console.log('📱 Проверь свой Telegram!');
    }
}, 3000);

// ==========================================
// ЭКСПОРТ ФУНКЦИЙ ДЛЯ ИСПОЛЬЗОВАНИЯ В ДРУГИХ ФАЙЛАХ
// ==========================================
window.tgNewDriverRegistration = tgNewDriverRegistration;
window.tgNewPassengerRegistration = tgNewPassengerRegistration;
window.tgVerificationApproved = tgVerificationApproved;
window.tgVerificationRejected = tgVerificationRejected;
window.tgDriverBlocked = tgDriverBlocked;
window.tgDriverUnblocked = tgDriverUnblocked;
window.tgDriverOnline = tgDriverOnline;
window.tgDriverOffline = tgDriverOffline;
window.tgShowDocuments = tgShowDocuments;
window.tgNewTrip = tgNewTrip;
window.tgSystemAlert = tgSystemAlert;
window.tgDailyReport = tgDailyReport;
window.tgSend = tgSend;

console.log('📱 Все функции Telegram экспортированы!');
console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━');