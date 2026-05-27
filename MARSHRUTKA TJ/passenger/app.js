// ============================================
// ПРИЛОЖЕНИЕ ПАССАЖИРА МАРШРУТКА TJ
// ПОЛНЫЙ КОД С AI-АССИСТЕНТОМ
// ============================================

let currentUser = null;
let chatHistory = [];
let favorites = [];

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('👤 Приложение пассажира запущено');
    loadFavorites();
    checkAuth();
});

// ========== ПРОВЕРКА АВТОРИЗАЦИИ ==========
function checkAuth() {
    const saved = localStorage.getItem('currentUser');
    
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            if (parsed.type === 'passenger') {
                const updated = API.storage.passengers.find(p => p.id === parsed.id);
                if (updated) {
                    currentUser = updated;
                    localStorage.setItem('currentUser', JSON.stringify({ type: 'passenger', ...updated }));
                    showScreen('home');
                    loadUserData();
                    loadHomeRoutes();
                    setGreeting();
                    document.getElementById('bottomNav').style.display = 'flex';
                    return;
                }
            }
        } catch (e) {
            console.error('Ошибка:', e);
        }
    }
    
    showScreen('login');
    document.getElementById('bottomNav').style.display = 'none';
}

// ========== НАВИГАЦИЯ ==========
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const screen = document.getElementById(screenId + '-screen');
    if (screen) screen.classList.add('active');
    
    // Навигация
    document.querySelectorAll('.bottom-nav .nav-item').forEach(item => item.classList.remove('active'));
    const navMap = { 'home': 0, 'routes': 1, 'ai': 2, 'favorites': 3, 'profile': 4 };
    const navItems = document.querySelectorAll('.bottom-nav .nav-item');
    if (navMap[screenId] !== undefined && navItems[navMap[screenId]]) {
        navItems[navMap[screenId]].classList.add('active');
    }
    
    // Загрузка данных
    if (screenId === 'routes') loadAllRoutes();
    if (screenId === 'favorites') loadFavoritesList();
    if (screenId === 'profile') loadProfileData();
}

// ========== АВТОРИЗАЦИЯ ==========
function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    
    if (tab === 'login') {
        document.querySelector('.auth-tab:first-child').classList.add('active');
        document.getElementById('loginForm').classList.add('active');
    } else {
        document.querySelector('.auth-tab:last-child').classList.add('active');
        document.getElementById('registerForm').classList.add('active');
    }
}

function loginPassenger(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value.trim();
    
    if (!email || !password) {
        showToast('❌ Заполните все поля!', 'error');
        return;
    }
    
    const result = API.login('passenger', email, password);
    
    if (result.success) {
        currentUser = result.user;
        localStorage.setItem('currentUser', JSON.stringify({ type: 'passenger', ...result.user }));
        showScreen('home');
        loadUserData();
        loadHomeRoutes();
        setGreeting();
        document.getElementById('bottomNav').style.display = 'flex';
        showToast('✅ Добро пожаловать, ' + currentUser.name + '!', 'success');
    } else {
        showToast('❌ ' + result.message, 'error');
    }
}

function registerPassenger(event) {
    event.preventDefault();
    
    const data = {
        name: document.getElementById('regName').value.trim(),
        phone: document.getElementById('regPhone').value.trim(),
        email: document.getElementById('regEmail').value.trim(),
        password: document.getElementById('regPassword').value.trim(),
        language: document.getElementById('regLanguage').value
    };
    
    if (!data.name || !data.phone || !data.email || !data.password) {
        showToast('❌ Заполните все поля!', 'error');
        return;
    }
    
    if (data.password.length < 6) {
        showToast('❌ Пароль минимум 6 символов!', 'error');
        return;
    }
    
    const result = API.registerPassenger(data);
    
    if (result.success) {
        currentUser = result.passenger;
        localStorage.setItem('currentUser', JSON.stringify({ type: 'passenger', ...result.passenger }));
        showScreen('home');
        loadUserData();
        loadHomeRoutes();
        setGreeting();
        document.getElementById('bottomNav').style.display = 'flex';
        showToast('✅ ' + result.message, 'success');
    } else {
        showToast('❌ ' + result.message, 'error');
    }
}

// ========== ПРИВЕТСТВИЕ ==========
function setGreeting() {
    const hour = new Date().getHours();
    let greeting;
    
    if (hour >= 6 && hour < 12) greeting = 'Доброе утро!';
    else if (hour >= 12 && hour < 18) greeting = 'Добрый день!';
    else if (hour >= 18 && hour < 22) greeting = 'Добрый вечер!';
    else greeting = 'Доброй ночи!';
    
    document.getElementById('greetingText').textContent = greeting;
    if (currentUser) {
        document.getElementById('greetingName').textContent = 'Куда поедем, ' + currentUser.name.split(' ')[0] + '?';
    }
}

// ========== ЗАГРУЗКА ДАННЫХ ==========
function loadUserData() {
    if (!currentUser) return;
    
    document.getElementById('profileName').textContent = currentUser.name;
    document.getElementById('profilePhone').textContent = '📞 ' + currentUser.phone;
    document.getElementById('profileEmail').textContent = '📧 ' + currentUser.email;
    document.getElementById('profileTrips').textContent = currentUser.trips || 0;
    document.getElementById('profileFavorites').textContent = favorites.length;
    document.getElementById('profileRating').textContent = currentUser.rating || 5.0;
}

function loadProfileData() {
    loadUserData();
}

function loadHomeRoutes() {
    const container = document.getElementById('homeRoutesList');
    if (!container) return;
    
    const routes = API.storage.routes.slice(0, 4);
    const verifiedDrivers = API.getVerifiedDrivers();
    
    container.innerHTML = routes.map(route => {
        const routeDrivers = verifiedDrivers.filter(d => d.route === `Маршрут ${route.number}`);
        const hasVerified = routeDrivers.length > 0;
        const isFav = favorites.find(f => f.routeId === route.id);
        
        return `
            <button class="route-card" onclick="showRouteDetail(${route.id})">
                <div class="route-card-header">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="route-number-badge">Маршрут ${route.number}</span>
                        ${hasVerified ? '<span class="route-verified" title="Есть проверенные водители">✅</span>' : ''}
                    </div>
                    <span class="route-price">${route.price} TJS</span>
                </div>
                <div class="route-path">
                    <span>📍 ${route.from}</span>
                    <span class="arrow">→</span>
                    <span>📍 ${route.to}</span>
                </div>
                <div class="route-meta">
                    <span>🕐 ${route.interval}</span>
                    <span>⏱️ ${route.duration}</span>
                    <span>🚐 ${routeDrivers.length} вод.</span>
                </div>
                <div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px;">
                    <span class="route-stops-preview">Остановки: ${route.stops?.slice(0, 2).join(' → ')}...</span>
                    <button class="btn-text" onclick="event.stopPropagation(); toggleFavorite(${route.id})" style="font-size:1.2em;">
                        ${isFav ? '⭐' : '☆'}
                    </button>
                </div>
            </button>
        `;
    }).join('');
}

function loadAllRoutes(filterQuery = '') {
    const container = document.getElementById('allRoutesList');
    if (!container) return;
    
    let routes = API.storage.routes;
    
    if (filterQuery) {
        const q = filterQuery.toLowerCase();
        routes = routes.filter(r => 
            r.number.includes(q) ||
            r.from.toLowerCase().includes(q) ||
            r.to.toLowerCase().includes(q) ||
            r.stops?.some(s => s.toLowerCase().includes(q))
        );
    }
    
    const verifiedDrivers = API.getVerifiedDrivers();
    
    if (routes.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--gray);">🚐 Маршруты не найдены</div>';
        return;
    }
    
    container.innerHTML = routes.map(route => {
        const routeDrivers = verifiedDrivers.filter(d => d.route === `Маршрут ${route.number}`);
        const hasVerified = routeDrivers.length > 0;
        const isFav = favorites.find(f => f.routeId === route.id);
        
        return `
            <button class="route-card" onclick="showRouteDetail(${route.id})">
                <div class="route-card-header">
                    <div style="display:flex;align-items:center;gap:8px;">
                        <span class="route-number-badge">Маршрут ${route.number}</span>
                        ${hasVerified ? '<span class="route-verified" title="Проверенные водители: ' + routeDrivers.map(d => d.name).join(', ') + '">✅</span>' : ''}
                    </div>
                    <span class="route-price">${route.price} TJS</span>
                </div>
                <div class="route-path">
                    <span>📍 ${route.from}</span>
                    <span class="arrow">→</span>
                    <span>📍 ${route.to}</span>
                </div>
                <div class="route-meta">
                    <span>🕐 ${route.interval}</span>
                    <span>⏱️ ${route.duration}</span>
                    <span>🚐 ${routeDrivers.length} вод.</span>
                </div>
                <div class="route-stops-preview">📍 ${route.stops?.join(' → ')}</div>
                <button class="btn-text" onclick="event.stopPropagation(); toggleFavorite(${route.id})" style="font-size:1.2em;margin-top:5px;">
                    ${isFav ? '⭐' : '☆'}
                </button>
            </button>
        `;
    }).join('');
}

function filterRoutes(query) {
    loadAllRoutes(query);
}

function searchRoutes(query) {
    if (query.length > 0) {
        showScreen('routes');
        loadAllRoutes(query);
    } else {
        loadHomeRoutes();
    }
}

function showRouteDetail(routeId) {
    const route = API.storage.routes.find(r => r.id === routeId);
    if (!route) return;
    
    const verifiedDrivers = API.getVerifiedDrivers().filter(d => d.route === `Маршрут ${route.number}`);
    const allDrivers = API.storage.drivers.filter(d => d.route === `Маршрут ${route.number}`);
    
    let driversText = '';
    if (allDrivers.length > 0) {
        driversText = '\n\n🚐 Водители:\n' + allDrivers.map(d => 
            `${d.verified ? '✅' : '⚠️'} ${d.name} (${d.rating || '—'}★)`
        ).join('\n');
    } else {
        driversText = '\n\n⚠️ Нет водителей на этом маршруте';
    }
    
    alert(`🚐 МАРШРУТ ${route.number}\n\n${route.from} → ${route.to}\n\n💰 Цена: ${route.price} TJS\n🕐 Интервал: ${route.interval}\n⏱️ В пути: ${route.duration}\n\n📍 Остановки:\n${route.stops?.map((s, i) => (i + 1) + '. ' + s).join('\n')}${driversText}`);
}

// ========== ИЗБРАННОЕ ==========
function loadFavorites() {
    try {
        favorites = JSON.parse(localStorage.getItem('passengerFavorites') || '[]');
    } catch (e) {
        favorites = [];
    }
}

function saveFavorites() {
    localStorage.setItem('passengerFavorites', JSON.stringify(favorites));
}

function toggleFavorite(routeId) {
    const index = favorites.findIndex(f => f.routeId === routeId);
    
    if (index >= 0) {
        favorites.splice(index, 1);
        showToast('Удалено из избранного', 'info');
    } else {
        favorites.push({ routeId, addedAt: new Date().toISOString() });
        showToast('⭐ Добавлено в избранное!', 'success');
    }
    
    saveFavorites();
    loadHomeRoutes();
    if (document.getElementById('favorites-screen').classList.contains('active')) {
        loadFavoritesList();
    }
}

function loadFavoritesList() {
    const container = document.getElementById('favoritesList');
    if (!container) return;
    
    if (favorites.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--gray);"><i class="fas fa-star" style="font-size:3em;opacity:0.3;display:block;margin-bottom:15px;"></i>Нет избранных маршрутов<br><small>Нажмите ☆ чтобы добавить</small></div>';
        return;
    }
    
    container.innerHTML = favorites.map(fav => {
        const route = API.storage.routes.find(r => r.id === fav.routeId);
        if (!route) return '';
        
        return `
            <button class="route-card" onclick="showRouteDetail(${route.id})" style="display:flex;justify-content:space-between;align-items:center;">
                <div>
                    <strong>Маршрут ${route.number}</strong>
                    <div style="font-size:0.85em;color:var(--gray);">${route.from} → ${route.to}</div>
                    <div style="font-size:0.8em;color:var(--gray);">${route.price} TJS • ${route.duration}</div>
                </div>
                <button class="btn-text" onclick="event.stopPropagation(); toggleFavorite(${route.id})" style="font-size:1.3em;">⭐</button>
            </button>
        `;
    }).join('');
}

// ========== AI АССИСТЕНТ ==========
function askAI(question) {
    addChatMessage('user', question);
    
    const response = API.getTouristAssistant(question, currentUser?.language || 'ru');
    
    setTimeout(() => {
        addChatMessage('bot', response.content, response.routeId);
    }, 500);
    
    scrollChat();
}

function askAIFromInput(event) {
    event.preventDefault();
    
    const input = document.getElementById('chatInput');
    const question = input.value.trim();
    
    if (!question) return;
    
    input.value = '';
    askAI(question);
}

function addChatMessage(type, content, routeId = null) {
    chatHistory.push({ type, content, routeId, time: new Date().toLocaleTimeString() });
    
    const container = document.getElementById('chatMessages');
    if (!container) return;
    
    if (type === 'user') {
        container.innerHTML += `
            <div class="chat-user-msg">
                <div class="user-bubble">${content}</div>
            </div>
        `;
    } else {
        container.innerHTML += `
            <div class="chat-bot-msg">
                <div class="bot-avatar">🤖</div>
                <div class="bot-bubble">
                    ${content.replace(/\n/g, '<br>')}
                    ${routeId ? `<button class="chat-route-btn" onclick="showRouteDetail(${routeId})">🚐 Открыть маршрут</button>` : ''}
                </div>
            </div>
        `;
    }
    
    scrollChat();
}

function scrollChat() {
    const container = document.getElementById('chatMessages');
    if (container) {
        setTimeout(() => {
            container.scrollTop = container.scrollHeight;
        }, 100);
    }
}

function clearChat() {
    chatHistory = [];
    const container = document.getElementById('chatMessages');
    if (container) {
        container.innerHTML = `
            <div class="chat-bot-msg">
                <div class="bot-avatar">🤖</div>
                <div class="bot-bubble">
                    <p>Чат очищен! Задайте новый вопрос.</p>
                </div>
            </div>
        `;
    }
    showToast('🗑️ Чат очищен', 'info');
}

// ========== ДОПОЛНИТЕЛЬНЫЕ ФУНКЦИИ ==========
function searchAndGo(place) {
    document.getElementById('searchInput').value = place;
    searchRoutes(place);
}

function findNearestStop() {
    showToast('📍 Определяем ближайшую остановку...', 'info');
    setTimeout(() => {
        const randomRoute = API.storage.routes[Math.floor(Math.random() * API.storage.routes.length)];
        if (randomRoute && randomRoute.stops) {
            const randomStop = randomRoute.stops[0];
            showToast(`📍 Ближайшая остановка: «${randomStop}»\n🚐 Маршрут ${randomRoute.number}\n📏 ~200 метров`, 'success');
        }
    }, 1500);
}

function startVoiceSearch() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        showToast('🎤 Говорите...', 'info');
        setTimeout(() => {
            showToast('🎤 Голосовой поиск активирован (демо)', 'info');
        }, 2000);
    } else {
        showToast('🎤 Голосовой поиск не поддерживается браузером', 'warning');
    }
}

// ========== ВСПОМОГАТЕЛЬНЫЕ ==========
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 4000);
}

function logoutPassenger() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    document.getElementById('bottomNav').style.display = 'none';
    showScreen('login');
}

console.log('✅ Приложение пассажира готово!');
// ========== ДОБАВИТЬ В КОНЕЦ ФАЙЛА ==========

// Переменные для карты
let passengerMapInstance = null;

// Инициализация карты пассажира
function initPassengerMap() {
    const container = document.getElementById('passengerMapContainer');
    if (!container) return;

    // Удаляем старую карту
    if (passengerMapInstance) {
        passengerMapInstance.remove();
        passengerMapInstance = null;
    }

    // Создаём карту
    passengerMapInstance = L.map('passengerMapContainer', {
        center: [38.5737, 68.7739],
        zoom: 14,
        zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap'
    }).addTo(passengerMapInstance);

    document.getElementById('mapLoading').style.display = 'none';
    console.log('🗺️ Карта пассажира готова');
}

// Получить мою локацию
async function getMyLocation() {
    showToast('📍 Определяем ваше местоположение...', 'info');

    if (!passengerGPS) {
        initPassengerGPS();
    }

    const position = await passengerGPS.getPassengerLocation();

    document.getElementById('locationResult').style.display = 'block';
    document.getElementById('myLat').textContent = position.lat.toFixed(6);
    document.getElementById('myLng').textContent = position.lng.toFixed(6);

    // Ищем ближайших водителей
    findAndShowNearbyDrivers();

    showToast('✅ Местоположение определено!', 'success');
}

// Найти и показать ближайших водителей
function findAndShowNearbyDrivers() {
    if (!passengerGPS) {
        initPassengerGPS();
    }

    passengerGPS.findNearbyDrivers(10); // радиус 10 км

    const driversList = document.getElementById('nearbyDriversList');
    const driversCount = document.getElementById('driversCount');

    if (passengerGPS.nearbyDrivers.length === 0) {
        driversList.innerHTML = `
            <div style="text-align: center; padding: 30px; color: var(--gray);">
                <i class="fas fa-car-side" style="font-size: 3em; opacity: 0.2; display: block; margin-bottom: 15px;"></i>
                <p>Поблизости нет активных водителей</p>
                <small>Попробуйте увеличить радиус поиска</small>
            </div>
        `;
        driversCount.textContent = '0 водителей';
    } else {
        driversCount.textContent = `${passengerGPS.nearbyDrivers.length} водителей`;
        driversList.innerHTML = passengerGPS.nearbyDrivers.map(d => 
            passengerGPS.getNearbyDriverCard(d)
        ).join('');
    }

    // Показываем на карте
    if (passengerMapInstance) {
        passengerGPS.showOnMap(passengerMapInstance);
    }
}

// Обновить всё
function refreshAllGPS() {
    showToast('🔄 Обновляем данные...', 'info');
    getMyLocation();
}

// Обновить карту
function refreshMap() {
    if (passengerMapInstance) {
        getMyLocation();
    } else {
        initPassengerMap();
        getMyLocation();
    }
}

// Показать водителя на карте
function showDriverOnMap(driverId) {
    if (!passengerGPS || !passengerMapInstance) return;

    const driver = passengerGPS.nearbyDrivers.find(d => d.driverId === driverId);
    if (driver) {
        passengerMapInstance.setView([driver.position.lat, driver.position.lng], 16);
        
        // Открываем попап
        passengerGPS.driverMarkers.forEach(m => {
            if (m.getLatLng().lat === driver.position.lat && m.getLatLng().lng === driver.position.lng) {
                m.openPopup();
            }
        });
    }
}

// Проложить маршрут до водителя
function findRouteToDriver(driverId) {
    const driver = passengerGPS.nearbyDrivers.find(d => d.driverId === driverId);
    if (!driver) return;

    showToast(`🧭 Маршрут до ${driver.name}\n📏 Расстояние: ${passengerGPS.formatDistance(driver.distance)}\n${driver.eta.text}`, 'info');
}

// Добавить в showScreen
const originalShowScreen = showScreen;
showScreen = function(screenId) {
    originalShowScreen(screenId);
    
    if (screenId === 'map') {
        setTimeout(() => {
            initPassengerMap();
            if (!passengerGPS) initPassengerGPS();
        }, 300);
    }
};

// Добавить кнопку карты в quick-actions на главной
document.addEventListener('DOMContentLoaded', function() {
    // Добавляем кнопку карты если её нет
    const quickActions = document.querySelector('.quick-actions');
    if (quickActions && !document.getElementById('mapQuickAction')) {
        const mapBtn = document.createElement('button');
        mapBtn.className = 'quick-action';
        mapBtn.id = 'mapQuickAction';
        mapBtn.onclick = function() { showScreen('map'); };
        mapBtn.innerHTML = `
            <div class="quick-icon"><i class="fas fa-map-marked-alt"></i></div>
            <span>Карта</span>
        `;
        quickActions.appendChild(mapBtn);
    }

    // Добавляем карту в нижнюю навигацию
    const bottomNav = document.querySelector('.bottom-nav');
    if (bottomNav && !document.getElementById('navMap')) {
        const navMap = document.createElement('button');
        navMap.className = 'nav-item';
        navMap.id = 'navMap';
        navMap.onclick = function() { showScreen('map'); };
        navMap.innerHTML = `
            <i class="fas fa-map-marked-alt"></i>
            <span>Карта</span>
        `;
        // Вставляем перед AI
        const aiNav = bottomNav.children[2];
        if (aiNav) {
            bottomNav.insertBefore(navMap, aiNav);
        }
    }
});