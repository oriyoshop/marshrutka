// ============================================
// АДМИН-ПАНЕЛЬ МАРШРУТКА TJ
// ПОЛНЫЙ КОД - ВСЁ РАБОТАЕТ
// ============================================

const ADMIN = {
    name: 'Ганиев Хочимирзо',
    role: 'Главный администратор',
    systemName: 'Маршрутка TJ',
    currency: 'TJS',
    language: 'ru',
    commission: 10,
    activities: []
};

// ========== ИНИЦИАЛИЗАЦИЯ ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log('🛠️ Админ-панель запущена');
    
    loadAllData();
    updateTime();
    countNotifications();
    
    setInterval(updateTime, 30000);
    setInterval(countNotifications, 10000);
});

// ========== НАВИГАЦИЯ ==========
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    const section = document.getElementById(sectionId);
    if (section) section.classList.add('active');
    
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    const navItems = document.querySelectorAll('.nav-item');
    const navMap = {
        'dashboard': 0,
        'drivers': 1,
        'passengers': 2,
        'routes': 3,
        'verifications': 4,
        'notifications': 5,
        'finance': 6,
        'settings': 7
    };
    
    if (navMap[sectionId] !== undefined && navItems[navMap[sectionId]]) {
        navItems[navMap[sectionId]].classList.add('active');
    }
    
    const titles = {
        'dashboard': '📊 Дашборд системы',
        'drivers': '🚐 Управление водителями',
        'passengers': '👥 Управление пассажирами',
        'routes': '🛣️ Управление маршрутами',
        'verifications': '✅ Верификация водителей',
        'notifications': '🔔 Уведомления',
        'finance': '💰 Финансовая отчётность',
        'settings': '⚙️ Настройки системы'
    };
    
    document.getElementById('sectionTitle').textContent = titles[sectionId] || '📊 Дашборд';
    
    // Загружаем данные для раздела
    switch(sectionId) {
        case 'dashboard': loadDashboard(); break;
        case 'drivers': loadDriversTable(); break;
        case 'passengers': loadPassengersTable(); break;
        case 'routes': loadRoutesTable(); break;
        case 'verifications': loadVerificationsTable(); break;
        case 'notifications': loadNotificationsList(); break;
        case 'finance': loadFinanceData(); break;
        case 'settings': loadSettingsForm(); break;
    }
}

// ========== ЗАГРУЗКА ВСЕХ ДАННЫХ ==========
function loadAllData() {
    loadDashboard();
    updateAdminInfo();
}

function loadDashboard() {
    const drivers = API.storage.drivers;
    const passengers = API.storage.passengers;
    const routes = API.storage.routes;
    const trips = API.storage.trips;
    const verifications = API.getVerificationRequests();
    
    document.getElementById('totalDrivers').textContent = drivers.length;
    document.getElementById('verifiedDrivers').textContent = drivers.filter(d => d.verified).length;
    document.getElementById('pendingVerifications').textContent = verifications.length;
    document.getElementById('totalPassengers').textContent = passengers.length;
    document.getElementById('totalRoutes').textContent = routes.length;
    document.getElementById('totalTrips').textContent = trips.length;
    document.getElementById('blockedDrivers').textContent = drivers.filter(d => d.status === 'blocked').length;
    
    let totalEarnings = 0;
    trips.forEach(trip => totalEarnings += (trip.price || 0));
    document.getElementById('totalEarnings').textContent = totalEarnings.toLocaleString() + ' TJS';
    
    createChart();
    loadRecentActivity();
    updateVerificationBadge(verifications.length);
}

function loadDriversTable() {
    const tbody = document.getElementById('driversTableBody');
    if (!tbody) return;
    
    const drivers = API.storage.drivers;
    
    if (drivers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--gray);">Нет водителей</td></tr>';
        return;
    }
    
    tbody.innerHTML = drivers.map(driver => `
        <tr>
            <td><strong>#D${driver.id.toString().padStart(3, '0')}</strong></td>
            <td>
                <div style="display:flex;align-items:center;gap:8px;">
                    <strong>${driver.name}</strong>
                    ${driver.verified ? '<span class="verified-badge" title="✅ Проверенный водитель">✅</span>' : '<span class="unverified-badge" title="⚠️ Не проверен">⚠️</span>'}
                </div>
            </td>
            <td>${driver.phone}</td>
            <td>${driver.email}</td>
            <td>${driver.route || 'Не назначен'}</td>
            <td>${driver.rating || '—'} ★</td>
            <td>${driver.trips || 0}</td>
            <td><span class="status-badge status-${driver.status}">${getStatusText(driver.status)}</span></td>
            <td>
                ${!driver.verified ? `<button class="btn-sm btn-verify" onclick="verifyDriverNow(${driver.id})" title="Верифицировать">✅</button>` : ''}
                <button class="btn-sm btn-view" onclick="viewDriverDetail(${driver.id})" title="Просмотр">👁️</button>
                ${driver.status === 'blocked' ? `<button class="btn-sm btn-unblock" onclick="unblockDriver(${driver.id})" title="Разблокировать">🔓</button>` : ''}
                ${driver.status !== 'blocked' && driver.status !== 'pending' ? `<button class="btn-sm btn-block" onclick="blockDriver(${driver.id})" title="Заблокировать">🚫</button>` : ''}
            </td>
        </tr>
    `).join('');
}

function loadPassengersTable() {
    const tbody = document.getElementById('passengersTableBody');
    if (!tbody) return;
    
    const passengers = API.storage.passengers;
    
    if (passengers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--gray);">Нет пассажиров</td></tr>';
        return;
    }
    
    tbody.innerHTML = passengers.map(p => `
        <tr>
            <td><strong>#P${p.id.toString().padStart(3, '0')}</strong></td>
            <td><strong>${p.name}</strong></td>
            <td>${p.phone}</td>
            <td>${p.email}</td>
            <td>${p.trips || 0}</td>
            <td>${p.rating || 5.0} ★</td>
            <td>
                <button class="btn-sm btn-view" onclick="viewPassengerDetail(${p.id})">👁️</button>
            </td>
        </tr>
    `).join('');
}

function loadRoutesTable() {
    const tbody = document.getElementById('routesTableBody');
    if (!tbody) return;
    
    const routes = API.storage.routes;
    
    if (routes.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--gray);">Нет маршрутов</td></tr>';
        return;
    }
    
    tbody.innerHTML = routes.map(route => `
        <tr>
            <td><span class="badge badge-primary">Маршрут ${route.number}</span></td>
            <td><strong>${route.from}</strong> → ${route.to}</td>
            <td>${route.stops ? route.stops.length : 0}</td>
            <td><strong>${route.price} TJS</strong></td>
            <td>${route.interval}</td>
            <td>${route.duration}</td>
            <td>
                <button class="btn-sm btn-view" onclick="viewRouteDetail(${route.id})">👁️</button>
                <button class="btn-sm btn-edit" onclick="editRoute(${route.id})">✏️</button>
                <button class="btn-sm btn-block" onclick="deleteRoute(${route.id})">🗑️</button>
            </td>
        </tr>
    `).join('');
}

function loadVerificationsTable() {
    const tbody = document.getElementById('verificationsTableBody');
    if (!tbody) return;
    
    const verifications = API.getVerificationRequests();
    
    document.getElementById('verificationCount').textContent = `${verifications.length} заявок`;
    updateVerificationBadge(verifications.length);
    
    if (verifications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--gray);">✅ Все водители проверены!<br><small>Новых заявок нет</small></td></tr>';
        return;
    }
    
    tbody.innerHTML = verifications.map(v => `
        <tr>
            <td><strong>#${v.id}</strong></td>
            <td><strong>${v.driverName}</strong></td>
            <td>${v.driverPhone}</td>
            <td>${v.vehicle}</td>
            <td>${new Date(v.submittedDate).toLocaleDateString('ru-RU')}</td>
            <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${v.message}">${v.message}</td>
            <td>
                <button class="btn-sm btn-verify" onclick="verifyDriverNow(${v.driverId})">✅ Одобрить</button>
                <button class="btn-sm btn-reject" onclick="rejectDriver(${v.driverId})">❌ Отклонить</button>
                <button class="btn-sm btn-view" onclick="viewDriverDocuments(${v.driverId})">📄 Документы</button>
            </td>
        </tr>
    `).join('');
}

function loadNotificationsList() {
    const container = document.getElementById('notificationsList');
    if (!container) return;
    
    const notifications = API.storage.notifications.sort((a, b) => b.id - a.id);
    
    if (notifications.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:var(--gray);">🔔 Нет уведомлений</div>';
        return;
    }
    
    container.innerHTML = notifications.map(n => `
        <div class="notification-item ${n.read ? '' : 'unread'}" onclick="openNotification(${n.id})">
            <div class="notification-icon">
                ${n.type === 'verification_request' ? '🔔' : n.type === 'verification_approved' ? '✅' : n.type === 'verification_rejected' ? '❌' : '📢'}
            </div>
            <div class="notification-content">
                <div class="notification-title">${n.title}</div>
                <div class="notification-message">${n.message}</div>
                <div class="notification-time">${n.time}</div>
            </div>
            ${!n.read ? '<button class="btn-sm btn-view" onclick="event.stopPropagation(); markNotificationRead(' + n.id + ')">✓</button>' : ''}
        </div>
    `).join('');
}

function loadFinanceData() {
    const trips = API.storage.trips;
    let total = 0;
    trips.forEach(t => total += (t.price || 0));
    
    document.getElementById('financeTotal').textContent = total.toLocaleString() + ' TJS';
    document.getElementById('financeToday').textContent = Math.round(total * 0.15).toLocaleString() + ' TJS';
    document.getElementById('financeWeek').textContent = Math.round(total * 0.5).toLocaleString() + ' TJS';
    document.getElementById('financeMonth').textContent = Math.round(total * 0.85).toLocaleString() + ' TJS';
}

function loadSettingsForm() {
    document.getElementById('systemName').value = ADMIN.systemName;
    document.getElementById('currencySelect').value = ADMIN.currency;
    document.getElementById('languageSelect').value = ADMIN.language;
    document.getElementById('commissionRate').value = ADMIN.commission;
}

// ========== ВЕРИФИКАЦИЯ ==========
function verifyDriverNow(driverId) {
    const driver = API.storage.drivers.find(d => d.id === driverId);
    if (!driver) {
        showToast('❌ Водитель не найден', 'error');
        return;
    }
    
    if (confirm(`✅ Подтвердить верификацию водителя?\n\nИмя: ${driver.name}\nТелефон: ${driver.phone}\nТранспорт: ${driver.vehicle?.model || '—'} ${driver.vehicle?.number || '—'}\n\nПосле подтверждения водитель сможет принимать заказы!`)) {
        const result = API.verifyDriver(driverId, ADMIN.name, true);
        
        if (result.success) {
            showToast(`✅ Водитель «${driver.name}» верифицирован!`, 'success');
            addActivity(`✅ Верифицирован водитель: ${driver.name}`);
            refreshAll();
        }
    }
}

function rejectDriver(driverId) {
    const driver = API.storage.drivers.find(d => d.id === driverId);
    if (!driver) return;
    
    const reason = prompt('❌ Причина отклонения:', 'Документы не соответствуют требованиям');
    
    if (reason) {
        API.verifyDriver(driverId, ADMIN.name, false);
        showToast(`❌ Верификация «${driver.name}» отклонена`, 'warning');
        addActivity(`❌ Отклонена верификация: ${driver.name}`);
        refreshAll();
    }
}

function blockDriver(driverId) {
    const driver = API.storage.drivers.find(d => d.id === driverId);
    if (!driver) return;
    
    if (confirm(`🚫 Заблокировать водителя «${driver.name}»?\n\nОн не сможет принимать заказы.`)) {
        driver.status = 'blocked';
        API.save();
        showToast(`🚫 Водитель «${driver.name}» заблокирован`, 'warning');
        addActivity(`🚫 Заблокирован: ${driver.name}`);
        refreshAll();
    }
}

function unblockDriver(driverId) {
    const driver = API.storage.drivers.find(d => d.id === driverId);
    if (!driver) return;
    
    if (confirm(`🔓 Разблокировать водителя «${driver.name}»?`)) {
        driver.status = 'active';
        API.save();
        showToast(`🔓 Водитель «${driver.name}» разблокирован`, 'success');
        addActivity(`🔓 Разблокирован: ${driver.name}`);
        refreshAll();
    }
}

// ========== ПРОСМОТР ДОКУМЕНТОВ ==========
function viewDriverDetail(driverId) {
    const driver = API.storage.drivers.find(d => d.id === driverId);
    if (!driver) return;
    
    alert(`👤 ВОДИТЕЛЬ #${driver.id}\n\n━━━━━━━━━━━━━━━━\n📛 Имя: ${driver.name}\n📞 Телефон: ${driver.phone}\n📧 Email: ${driver.email}\n\n🚐 Маршрут: ${driver.route || 'Не назначен'}\n⭐ Рейтинг: ${driver.rating || '—'} ★\n🚗 Поездок: ${driver.trips || 0}\n\n✅ Верифицирован: ${driver.verified ? 'Да (' + (driver.verifiedBy || '—') + ')' : 'Нет'}\n📅 Дата верификации: ${driver.verifiedDate || '—'}\n\n🚛 Транспорт: ${driver.vehicle?.model || '—'} ${driver.vehicle?.number || '—'}\n🎨 Цвет: ${driver.vehicle?.color || '—'}\n📅 Год: ${driver.vehicle?.year || '—'}`);
}

function viewDriverDocuments(driverId) {
    const driver = API.storage.drivers.find(d => d.id === driverId);
    if (!driver) return;
    
    const modal = document.getElementById('driverDetailModal');
    const content = document.getElementById('driverDetailContent');
    
    content.innerHTML = `
        <div style="padding: 20px;">
            <h3 style="margin-bottom: 15px;">📄 Документы: ${driver.name}</h3>
            <div class="doc-item"><strong>📋 Паспорт:</strong> ${driver.documents?.passport || 'Не указан'}</div>
            <div class="doc-item"><strong>🚗 Вод. удостоверение:</strong> ${driver.documents?.license || 'Не указано'}</div>
            <div class="doc-item"><strong>📝 Техпаспорт:</strong> ${driver.documents?.vehicleReg || 'Не указан'}</div>
            <div class="doc-item"><strong>🚛 Транспорт:</strong> ${driver.vehicle?.model || '—'} ${driver.vehicle?.number || '—'}</div>
            <div class="doc-item"><strong>🎨 Цвет:</strong> ${driver.vehicle?.color || '—'}</div>
            <div class="doc-item"><strong>📅 Год выпуска:</strong> ${driver.vehicle?.year || '—'}</div>
            <div class="doc-item"><strong>📧 Email:</strong> ${driver.email}</div>
            <div class="doc-item"><strong>📞 Телефон:</strong> ${driver.phone}</div>
            <div style="margin-top: 20px; display: flex; gap: 10px;">
                <button class="btn btn-success" onclick="verifyDriverNow(${driver.id}); closeModal('driverDetailModal')">✅ Одобрить</button>
                <button class="btn btn-danger" onclick="rejectDriver(${driver.id}); closeModal('driverDetailModal')">❌ Отклонить</button>
                <button class="btn btn-secondary" onclick="closeModal('driverDetailModal')">Закрыть</button>
            </div>
        </div>
    `;
    
    modal.classList.add('active');
}

function viewPassengerDetail(passengerId) {
    const p = API.storage.passengers.find(ps => ps.id === passengerId);
    if (!p) return;
    alert(`👤 ПАССАЖИР #${p.id}\n\n📛 Имя: ${p.name}\n📞 Телефон: ${p.phone}\n📧 Email: ${p.email}\n🚗 Поездок: ${p.trips || 0}\n⭐ Рейтинг: ${p.rating || 5.0} ★`);
}

function viewRouteDetail(routeId) {
    const route = API.storage.routes.find(r => r.id === routeId);
    if (!route) return;
    alert(`🛣️ МАРШРУТ ${route.number}\n\n📍 ${route.from} → ${route.to}\n\n💰 Цена: ${route.price} TJS\n🕐 Интервал: ${route.interval}\n⏱️ В пути: ${route.duration}\n\n📍 Остановки:\n${route.stops?.map((s, i) => `${i+1}. ${s}`).join('\n') || 'Нет данных'}`);
}

// ========== ДОБАВЛЕНИЕ ==========
function addNewDriver() {
    const name = prompt('ФИО водителя:');
    if (!name) return;
    const phone = prompt('Телефон (+992...):', '+992');
    if (!phone) return;
    const email = prompt('Email:');
    if (!email) return;
    
    API.storage.drivers.push({
        id: API.storage.drivers.length + 1,
        name, phone, email,
        password: '123456',
        route: 'Не назначен',
        rating: 0,
        status: 'active',
        verified: true,
        verifiedBy: ADMIN.name,
        verifiedDate: new Date().toISOString().split('T')[0],
        trips: 0,
        documents: { passport: '', license: '', vehicleReg: '' },
        vehicle: { model: '', number: '', color: '', year: 2024 }
    });
    
    API.save();
    showToast('✅ Водитель добавлен!', 'success');
    addActivity(`➕ Добавлен водитель: ${name}`);
    loadDriversTable();
    loadDashboard();
}

function addNewRoute() {
    const number = prompt('Номер маршрута:', String(API.storage.routes.length + 1));
    if (!number) return;
    const from = prompt('Откуда:');
    if (!from) return;
    const to = prompt('Куда:');
    if (!to) return;
    const price = parseInt(prompt('Цена (TJS):', '3')) || 3;
    const interval = prompt('Интервал:', '15-20 мин') || '15-20 мин';
    const duration = prompt('Время в пути:', '20-25 мин') || '20-25 мин';
    const stopsStr = prompt('Остановки (через запятую):', 'Остановка 1, Остановка 2') || '';
    
    API.storage.routes.push({
        id: API.storage.routes.length + 1,
        number, from, to, price, interval, duration,
        stops: stopsStr.split(',').map(s => s.trim()).filter(s => s),
        coords: { lat: 38.57 + Math.random() * 0.03, lng: 68.77 + Math.random() * 0.03 }
    });
    
    API.save();
    showToast('✅ Маршрут добавлен!', 'success');
    addActivity(`➕ Добавлен маршрут ${number}: ${from} → ${to}`);
    loadRoutesTable();
    loadDashboard();
}

function deleteRoute(routeId) {
    const route = API.storage.routes.find(r => r.id === routeId);
    if (!route) return;
    
    if (confirm(`🗑️ Удалить маршрут ${route.number} «${route.from} → ${route.to}»?`)) {
        API.storage.routes = API.storage.routes.filter(r => r.id !== routeId);
        API.save();
        showToast('🗑️ Маршрут удалён', 'info');
        addActivity(`🗑️ Удалён маршрут ${route.number}`);
        loadRoutesTable();
        loadDashboard();
    }
}

function editRoute(routeId) {
    const route = API.storage.routes.find(r => r.id === routeId);
    if (!route) return;
    
    const price = parseInt(prompt('Новая цена (TJS):', route.price));
    if (price) {
        route.price = price;
        API.save();
        showToast('✅ Маршрут обновлён!', 'success');
        loadRoutesTable();
    }
}

// ========== УВЕДОМЛЕНИЯ ==========
function openNotification(notificationId) {
    const notification = API.storage.notifications.find(n => n.id === notificationId);
    if (!notification) return;
    
    API.markNotificationRead(notificationId);
    
    if (notification.type === 'verification_request' && notification.driverId) {
        showSection('verifications');
    }
    
    loadNotificationsList();
    countNotifications();
}

function markNotificationRead(notificationId) {
    API.markNotificationRead(notificationId);
    loadNotificationsList();
    countNotifications();
    showToast('✓ Отмечено прочитанным', 'info');
}

function markAllNotificationsRead() {
    API.storage.notifications.forEach(n => n.read = true);
    API.save();
    loadNotificationsList();
    countNotifications();
    showToast('✓ Все уведомления прочитаны', 'info');
}

function countNotifications() {
    const unread = API.storage.notifications.filter(n => !n.read).length;
    const badge = document.getElementById('notificationBadge');
    if (badge) {
        badge.textContent = unread > 0 ? unread : '0';
    }
    
    const verifyRequests = API.getVerificationRequests().length;
    const verifyBadge = document.getElementById('verificationBadge');
    if (verifyBadge) {
        verifyBadge.textContent = verifyRequests;
    }
}

function updateVerificationBadge(count) {
    const badge = document.getElementById('verificationBadge');
    if (badge) badge.textContent = count;
}

// ========== АКТИВНОСТЬ ==========
function addActivity(message) {
    ADMIN.activities.unshift({
        message,
        time: new Date().toLocaleString('ru-RU')
    });
    
    if (ADMIN.activities.length > 20) {
        ADMIN.activities = ADMIN.activities.slice(0, 20);
    }
    
    loadRecentActivity();
}

function loadRecentActivity() {
    const container = document.getElementById('recentActivity');
    if (!container) return;
    
    if (ADMIN.activities.length === 0) {
        ADMIN.activities.push({
            message: '🟢 Система запущена',
            time: new Date().toLocaleString('ru-RU')
        });
    }
    
    container.innerHTML = ADMIN.activities.map(a => `
        <div class="activity-item">
            <span>${a.message}</span>
            <span class="activity-time">${a.time}</span>
        </div>
    `).join('');
}

// ========== ГРАФИК ==========
function createChart() {
    const container = document.getElementById('earningsChart');
    if (!container) return;
    
    const days = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
    const values = [156, 142, 178, 165, 198, 245, 223];
    const maxValue = Math.max(...values);
    
    container.innerHTML = `
        <div class="chart-bars">
            ${days.map((day, i) => `
                <div class="chart-bar-wrapper">
                    <div class="chart-bar" style="height: ${Math.max((values[i] / maxValue) * 100, 5)}%;" title="${day}: ${values[i]} TJS">
                        <span class="chart-value">${values[i]}</span>
                    </div>
                    <span class="chart-label">${day}</span>
                </div>
            `).join('')}
        </div>
    `;
}

// ========== НАСТРОЙКИ ==========
function saveSettings() {
    ADMIN.systemName = document.getElementById('systemName').value;
    ADMIN.currency = document.getElementById('currencySelect').value;
    ADMIN.language = document.getElementById('languageSelect').value;
    ADMIN.commission = parseInt(document.getElementById('commissionRate').value) || 10;
    
    localStorage.setItem('adminSettings', JSON.stringify(ADMIN));
    showToast('✅ Настройки сохранены!', 'success');
    addActivity('⚙️ Настройки системы обновлены');
}

// ========== ПОИСК ==========
function searchDrivers(query) {
    const tbody = document.getElementById('driversTableBody');
    if (!tbody) return;
    
    const drivers = API.storage.drivers;
    const filtered = drivers.filter(d => 
        d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.phone.includes(query) ||
        d.email.toLowerCase().includes(query.toLowerCase())
    );
    
    if (filtered.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:var(--gray);">Ничего не найдено</td></tr>';
        return;
    }
    
    tbody.innerHTML = filtered.map(driver => `
        <tr>
            <td>#D${driver.id.toString().padStart(3, '0')}</td>
            <td>${driver.verified ? '✅ ' : '⚠️ '}${driver.name}</td>
            <td>${driver.phone}</td>
            <td>${driver.email}</td>
            <td>${driver.route || '—'}</td>
            <td>${driver.rating || '—'} ★</td>
            <td>${driver.trips || 0}</td>
            <td><span class="status-badge status-${driver.status}">${getStatusText(driver.status)}</span></td>
            <td>
                <button class="btn-sm btn-view" onclick="viewDriverDetail(${driver.id})">👁️</button>
            </td>
        </tr>
    `).join('');
}

function searchPassengers(query) {
    const tbody = document.getElementById('passengersTableBody');
    if (!tbody) return;
    
    const passengers = API.storage.passengers.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.phone.includes(query) ||
        p.email.toLowerCase().includes(query.toLowerCase())
    );
    
    if (passengers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:var(--gray);">Ничего не найдено</td></tr>';
        return;
    }
    
    tbody.innerHTML = passengers.map(p => `
        <tr>
            <td>#P${p.id.toString().padStart(3, '0')}</td>
            <td>${p.name}</td>
            <td>${p.phone}</td>
            <td>${p.email}</td>
            <td>${p.trips || 0}</td>
            <td>${p.rating || 5.0} ★</td>
            <td><button class="btn-sm btn-view" onclick="viewPassengerDetail(${p.id})">👁️</button></td>
        </tr>
    `).join('');
}

// ========== ВСПОМОГАТЕЛЬНЫЕ ==========
function getStatusText(status) {
    const map = {
        'active': '🟢 Активен',
        'pending': '🟡 Ожидает',
        'blocked': '🔴 Заблокирован',
        'rejected': '⚫ Отклонён'
    };
    return map[status] || status;
}

function refreshAll() {
    loadDashboard();
    loadDriversTable();
    loadVerificationsTable();
    loadNotificationsList();
    countNotifications();
}

function updateTime() {
    const timeEl = document.getElementById('currentTime');
    if (timeEl) {
        timeEl.textContent = new Date().toLocaleString('ru-RU');
    }
}

function updateAdminInfo() {
    document.getElementById('adminName').textContent = ADMIN.name;
    document.getElementById('adminRole').textContent = ADMIN.role;
}

function toggleSidebar() {
    document.getElementById('sidebar').classList.toggle('collapsed');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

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

function logout() {
    if (confirm('Выйти из админ-панели?')) {
        window.location.href = '../index.html';
    }
}

console.log('✅ Админ-панель полностью готова к работе!');