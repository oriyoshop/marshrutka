// ============================================
// ДАННЫЕ ДЛЯ АДМИН-ПАНЕЛИ
// ============================================

const adminConfig = {
    appName: 'Маршрутка TJ',
    version: '3.0.0',
    author: 'Маршрутка TJ Team',
    defaultCurrency: 'TJS',
    defaultLanguage: 'ru',
    commissionRate: 10,
    
    // Цвета статусов
    statusColors: {
        active: '#27ae60',
        pending: '#f39c12',
        blocked: '#e74c3c',
        rejected: '#95a5a6',
        online: '#2ecc71',
        offline: '#95a5a6'
    },
    
    // Тексты статусов
    statusText: {
        active: '🟢 Активен',
        pending: '🟡 Ожидает',
        blocked: '🔴 Заблокирован',
        rejected: '⚫ Отклонён'
    },
    
    // Разделы админ-панели
    sections: [
        { id: 'dashboard', icon: 'fa-tachometer-alt', label: 'Дашборд' },
        { id: 'drivers', icon: 'fa-user-tie', label: 'Водители' },
        { id: 'passengers', icon: 'fa-users', label: 'Пассажиры' },
        { id: 'routes', icon: 'fa-route', label: 'Маршруты' },
        { id: 'verifications', icon: 'fa-check-circle', label: 'Верификация' },
        { id: 'notifications', icon: 'fa-bell', label: 'Уведомления' },
        { id: 'finance', icon: 'fa-chart-line', label: 'Финансы' },
        { id: 'settings', icon: 'fa-cog', label: 'Настройки' }
    ],
    
    // Типы уведомлений
    notificationTypes: {
        verification_request: {
            icon: '🔔',
            color: '#f39c12',
            label: 'Заявка на верификацию'
        },
        verification_approved: {
            icon: '✅',
            color: '#27ae60',
            label: 'Верификация одобрена'
        },
        verification_rejected: {
            icon: '❌',
            color: '#e74c3c',
            label: 'Верификация отклонена'
        },
        new_driver: {
            icon: '👤',
            color: '#3498db',
            label: 'Новый водитель'
        },
        system: {
            icon: '📢',
            color: '#95a5a6',
            label: 'Системное'
        }
    }
};

// Форматирование валюты
function formatCurrency(amount, currency = 'TJS') {
    return amount.toLocaleString() + ' ' + currency;
}

// Форматирование даты
function formatDate(dateString) {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleDateString('ru-RU', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
}

// Форматирование времени
function formatTime(dateString) {
    if (!dateString) return '—';
    return new Date(dateString).toLocaleTimeString('ru-RU', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Форматирование телефона
function formatPhone(phone) {
    if (!phone) return '—';
    return phone.replace(/(\+992)(\d{2})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4 $5');
}

// Генерация ID
function generateId(prefix = '') {
    return prefix + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// Получить иконку для типа уведомления
function getNotificationIcon(type) {
    return adminConfig.notificationTypes[type]?.icon || '📢';
}

// Получить цвет для типа уведомления
function getNotificationColor(type) {
    return adminConfig.notificationTypes[type]?.color || '#95a5a6';
}

// Экспорт для использования в app.js
console.log('📦 Данные админ-панели загружены');