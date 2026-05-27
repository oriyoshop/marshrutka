// ============================================
// SERVICE WORKER ДЛЯ ПАССАЖИРА
// ============================================

const CACHE_NAME = 'marshrutka-passenger-v3';
const urlsToCache = [
    '/passenger/',
    '/passenger/index.html',
    '/passenger/styles.css',
    '/passenger/app.js',
    '/shared/api.js',
    'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css'
];

// Установка
self.addEventListener('install', function(event) {
    console.log('👤 Service Worker пассажира: установка');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(function(cache) {
                console.log('📦 Кэширование файлов');
                return cache.addAll(urlsToCache);
            })
            .catch(function(error) {
                console.error('❌ Ошибка кэширования:', error);
            })
    );
});

// Активация
self.addEventListener('activate', function(event) {
    console.log('👤 Service Worker пассажира: активирован');
    const cacheWhitelist = [CACHE_NAME];
    
    event.waitUntil(
        caches.keys().then(function(cacheNames) {
            return Promise.all(
                cacheNames.map(function(cacheName) {
                    if (cacheWhitelist.indexOf(cacheName) === -1) {
                        console.log('🗑️ Удаление старого кэша:', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// Перехват запросов
self.addEventListener('fetch', function(event) {
    event.respondWith(
        caches.match(event.request)
            .then(function(response) {
                // Возвращаем из кэша если есть
                if (response) {
                    return response;
                }
                
                // Иначе делаем запрос
                return fetch(event.request)
                    .then(function(response) {
                        // Кэшируем только успешные GET запросы
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        
                        const responseToCache = response.clone();
                        caches.open(CACHE_NAME)
                            .then(function(cache) {
                                cache.put(event.request, responseToCache);
                            });
                        
                        return response;
                    })
                    .catch(function() {
                        // Если нет интернета и нет в кэше
                        return new Response('Нет подключения к интернету', {
                            status: 503,
                            statusText: 'Service Unavailable'
                        });
                    });
            })
    );
});

// Push уведомления
self.addEventListener('push', function(event) {
    let data = {
        title: 'Маршрутка TJ',
        body: 'Новое уведомление',
        icon: '/icon-192.png'
    };
    
    if (event.data) {
        try {
            data = JSON.parse(event.data.text());
        } catch (e) {
            data.body = event.data.text();
        }
    }
    
    const options = {
        body: data.body,
        icon: data.icon || '/icon-192.png',
        badge: '/icon-192.png',
        vibrate: [200, 100, 200],
        data: {
            url: data.url || '/passenger/'
        }
    };
    
    event.waitUntil(
        self.registration.showNotification(data.title, options)
    );
});

// Клик по уведомлению
self.addEventListener('notificationclick', function(event) {
    event.notification.close();
    
    event.waitUntil(
        clients.matchAll({type: 'window'})
            .then(function(clientList) {
                for (const client of clientList) {
                    if (client.url.includes('/passenger/') && 'focus' in client) {
                        return client.focus();
                    }
                }
                if (clients.openWindow) {
                    return clients.openWindow('/passenger/');
                }
            })
    );
});

console.log('👤 Service Worker пассажира зарегистрирован');