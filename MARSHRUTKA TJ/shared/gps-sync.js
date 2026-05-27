// ============================================
// GPS СИНХРОНИЗАЦИЯ МЕЖДУ ВСЕМИ ПРИЛОЖЕНИЯМИ
// Связка: Водитель → Сервер → Пассажир → Админ
// ============================================

class GPSSyncSystem {
    constructor() {
        this.drivers = {};        // Все водители
        this.updateInterval = 5000; // Интервал обновления 5 сек
        this.isRunning = false;
        this.listeners = [];
        
        // Загружаем сохранённые данные
        this.loadFromStorage();
    }
    
    // Загрузить из localStorage
    loadFromStorage() {
        try {
            const saved = localStorage.getItem('gps_sync_drivers');
            if (saved) {
                this.drivers = JSON.parse(saved);
            }
        } catch (e) {
            console.error('Ошибка загрузки GPS данных:', e);
            this.drivers = {};
        }
    }
    
    // Сохранить в localStorage
    saveToStorage() {
        try {
            localStorage.setItem('gps_sync_drivers', JSON.stringify(this.drivers));
        } catch (e) {
            console.error('Ошибка сохранения GPS данных:', e);
        }
    }
    
    // ========== ДЛЯ ВОДИТЕЛЯ ==========
    
    // Обновить позицию водителя
    updateDriverPosition(driverId, position) {
        const driverData = {
            driverId: driverId,
            latitude: position.lat || position.latitude,
            longitude: position.lng || position.longitude,
            speed: position.speed || 0,
            heading: position.heading || 0,
            accuracy: position.accuracy || 10,
            timestamp: Date.now(),
            lastUpdate: new Date().toISOString(),
            status: 'active'
        };
        
        this.drivers[driverId] = driverData;
        this.saveToStorage();
        
        // Оповещаем слушателей
        this.notifyListeners('driverUpdate', driverData);
        
        return driverData;
    }
    
    // Начать отслеживание позиции водителя
    startDriverTracking(driverId, routeId) {
        if (!navigator.geolocation) {
            console.warn('Геолокация не поддерживается');
            this.startSimulatedTracking(driverId, routeId);
            return false;
        }
        
        this.isRunning = true;
        
        // Реальное отслеживание
        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                const data = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    speed: position.coords.speed || 0,
                    heading: position.coords.heading || 0,
                    accuracy: position.coords.accuracy || 10
                };
                
                this.updateDriverPosition(driverId, data);
                
                // Также сохраняем в API
                if (typeof API !== 'undefined') {
                    const driver = API.storage.drivers.find(d => d.id === driverId);
                    if (driver) {
                        driver.lastPosition = data;
                        driver.lastUpdate = new Date().toISOString();
                        API.save();
                    }
                }
            },
            (error) => {
                console.error('Ошибка GPS:', error);
                this.startSimulatedTracking(driverId, routeId);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
                distanceFilter: 10
            }
        );
        
        // Сохраняем ID наблюдения
        this.drivers[driverId].watchId = watchId;
        this.saveToStorage();
        
        return true;
    }
    
    // Симулированное отслеживание (демо)
    startSimulatedTracking(driverId, routeId) {
        console.log('🔄 Запуск симулированного GPS для водителя', driverId);
        
        this.isRunning = true;
        
        const simulateMovement = () => {
            if (!this.isRunning) return;
            
            const lastPos = this.drivers[driverId] || {
                latitude: 38.57 + Math.random() * 0.02,
                longitude: 68.77 + Math.random() * 0.02
            };
            
            const newPos = {
                lat: lastPos.latitude + (Math.random() - 0.5) * 0.005,
                lng: lastPos.longitude + (Math.random() - 0.5) * 0.005,
                speed: 20 + Math.random() * 30,
                heading: Math.random() * 360,
                accuracy: 5
            };
            
            this.updateDriverPosition(driverId, newPos);
            
            // Также сохраняем в API
            if (typeof API !== 'undefined') {
                const driver = API.storage.drivers.find(d => d.id === driverId);
                if (driver) {
                    driver.lastPosition = newPos;
                    driver.lastUpdate = new Date().toISOString();
                    API.save();
                }
            }
        };
        
        // Запускаем интервал
        const intervalId = setInterval(simulateMovement, this.updateInterval);
        this.drivers[driverId].simIntervalId = intervalId;
    }
    
    // Остановить отслеживание
    stopDriverTracking(driverId) {
        const driver = this.drivers[driverId];
        
        if (driver) {
            // Останавливаем реальное отслеживание
            if (driver.watchId && navigator.geolocation) {
                navigator.geolocation.clearWatch(driver.watchId);
            }
            
            // Останавливаем симуляцию
            if (driver.simIntervalId) {
                clearInterval(driver.simIntervalId);
            }
            
            driver.status = 'offline';
            this.saveToStorage();
        }
        
        this.isRunning = false;
    }
    
    // ========== ДЛЯ ПАССАЖИРА ==========
    
    // Получить позицию водителя для маршрута
    getDriversForRoute(routeNumber) {
        const routeDrivers = [];
        
        // Ищем водителей на этом маршруте
        if (typeof API !== 'undefined') {
            const drivers = API.storage.drivers.filter(d => 
                d.verified && 
                d.status === 'active' && 
                d.route === `Маршрут ${routeNumber}`
            );
            
            drivers.forEach(driver => {
                if (driver.lastPosition) {
                    routeDrivers.push({
                        driverId: driver.id,
                        driverName: driver.name,
                        verified: driver.verified,
                        rating: driver.rating,
                        position: driver.lastPosition,
                        vehicle: driver.vehicle,
                        lastUpdate: driver.lastUpdate
                    });
                }
            });
        }
        
        // Добавляем данные из GPS синхронизации
        for (let driverId in this.drivers) {
            const driver = this.drivers[driverId];
            if (driver.status === 'active' && !routeDrivers.find(d => d.driverId == driverId)) {
                routeDrivers.push({
                    driverId: parseInt(driverId),
                    position: {
                        lat: driver.latitude,
                        lng: driver.longitude,
                        speed: driver.speed,
                        heading: driver.heading
                    },
                    lastUpdate: driver.lastUpdate
                });
            }
        }
        
        return routeDrivers;
    }
    
    // Рассчитать время прибытия
    calculateETA(driverPosition, stopPosition) {
        const latDiff = (stopPosition.lat - driverPosition.lat) * 111000; // в метрах
        const lngDiff = (stopPosition.lng - driverPosition.lng) * 85000;
        const distanceMeters = Math.sqrt(latDiff ** 2 + lngDiff ** 2);
        
        const speedKmH = driverPosition.speed || 30;
        const speedMS = speedKmH * 1000 / 3600;
        const timeSeconds = distanceMeters / speedMS;
        const timeMinutes = Math.round(timeSeconds / 60);
        
        return {
            distance: Math.round(distanceMeters),
            distanceKm: (distanceMeters / 1000).toFixed(1),
            timeMinutes: timeMinutes,
            timeText: timeMinutes < 1 ? 'Менее минуты' : 
                     timeMinutes === 1 ? '1 минута' :
                     timeMinutes < 5 ? `${timeMinutes} минуты` : `${timeMinutes} минут`
        };
    }
    
    // ========== ДЛЯ АДМИНА ==========
    
    // Получить всех водителей с GPS
    getAllDriversGPS() {
        const allDrivers = [];
        
        if (typeof API !== 'undefined') {
            API.storage.drivers.forEach(driver => {
                allDrivers.push({
                    id: driver.id,
                    name: driver.name,
                    verified: driver.verified,
                    status: driver.status,
                    route: driver.route,
                    vehicle: driver.vehicle,
                    position: driver.lastPosition || null,
                    lastUpdate: driver.lastUpdate || null,
                    rating: driver.rating,
                    trips: driver.trips
                });
            });
        }
        
        return allDrivers;
    }
    
    // Получить статистику GPS
    getGPSStats() {
        const drivers = this.getAllDriversGPS();
        
        return {
            total: drivers.length,
            online: drivers.filter(d => d.position && d.status === 'active').length,
            offline: drivers.filter(d => !d.position || d.status !== 'active').length,
            moving: drivers.filter(d => d.position && d.position.speed > 5).length,
            lastUpdate: new Date().toISOString()
        };
    }
    
    // ========== СЛУШАТЕЛИ ==========
    
    addListener(callback) {
        this.listeners.push(callback);
    }
    
    notifyListeners(event, data) {
        this.listeners.forEach(callback => {
            try {
                callback(event, data);
            } catch (e) {
                console.error('Ошибка слушателя:', e);
            }
        });
    }
}

// Создаём глобальный экземпляр
const gpsSync = new GPSSyncSystem();

console.log('📍 GPS синхронизация загружена');