// ============================================
// GPS ПРОСМОТРЩИК ПАССАЖИРА
// Показывает ближайших водителей и их точную локацию
// ============================================

class PassengerGPSViewer {
    constructor() {
        this.passengerPosition = null;
        this.nearbyDrivers = [];
        this.driverMarkers = [];
        this.passengerMarker = null;
    }

    // Получить позицию пассажира
    getPassengerLocation() {
        return new Promise((resolve) => {
            if (!navigator.geolocation) {
                // Симуляция для демо
                const simPos = {
                    lat: 38.5737 + (Math.random() - 0.5) * 0.01,
                    lng: 68.7739 + (Math.random() - 0.5) * 0.01
                };
                this.passengerPosition = simPos;
                resolve(simPos);
                return;
            }

            navigator.geolocation.getCurrentPosition(
                (position) => {
                    this.passengerPosition = {
                        lat: position.coords.latitude,
                        lng: position.coords.longitude
                    };
                    resolve(this.passengerPosition);
                },
                () => {
                    // Ошибка — симуляция
                    const simPos = {
                        lat: 38.5737 + (Math.random() - 0.5) * 0.01,
                        lng: 68.7739 + (Math.random() - 0.5) * 0.01
                    };
                    this.passengerPosition = simPos;
                    resolve(simPos);
                },
                { enableHighAccuracy: true, timeout: 5000 }
            );
        });
    }

    // Найти ближайших водителей
    findNearbyDrivers(maxDistance = 5) {
        this.nearbyDrivers = [];

        // Берём водителей из API
        if (typeof API === 'undefined') return this.nearbyDrivers;

        const verifiedDrivers = API.getVerifiedDrivers();
        const activeDrivers = verifiedDrivers.filter(d => d.status === 'active');

        activeDrivers.forEach(driver => {
            // Берём позицию из нескольких источников
            let driverPos = driver.lastPosition;
            
            // Если нет позиции в API — пробуем GPS синхронизацию
            if (!driverPos && typeof gpsSync !== 'undefined') {
                const gpsData = gpsSync.drivers[driver.id];
                if (gpsData) {
                    driverPos = {
                        lat: gpsData.latitude,
                        lng: gpsData.longitude,
                        speed: gpsData.speed,
                        heading: gpsData.heading
                    };
                }
            }

            // Если всё ещё нет — пробуем localStorage
            if (!driverPos) {
                const saved = localStorage.getItem(`driver_${driver.id}_position`);
                if (saved) {
                    driverPos = JSON.parse(saved);
                }
            }

            if (driverPos) {
                const distance = this.calculateDistance(
                    this.passengerPosition,
                    driverPos
                );

                if (distance <= maxDistance) {
                    this.nearbyDrivers.push({
                        driverId: driver.id,
                        name: driver.name,
                        rating: driver.rating,
                        route: driver.route,
                        vehicle: driver.vehicle,
                        position: driverPos,
                        distance: distance,
                        eta: this.calculateETA(distance, driverPos.speed || 30)
                    });
                }
            }
        });

        // Сортируем по расстоянию
        this.nearbyDrivers.sort((a, b) => a.distance - b.distance);

        return this.nearbyDrivers;
    }

    // Рассчитать расстояние между двумя точками
    calculateDistance(pos1, pos2) {
        const R = 6371; // радиус Земли в км
        const lat1 = pos1.lat * Math.PI / 180;
        const lat2 = pos2.lat * Math.PI / 180;
        const dLat = (pos2.lat - pos1.lat) * Math.PI / 180;
        const dLng = (pos2.lng - pos1.lng) * Math.PI / 180;

        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(lat1) * Math.cos(lat2) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c; // расстояние в км
    }

    // Рассчитать время прибытия
    calculateETA(distanceKm, speedKmh) {
        if (!speedKmh || speedKmh <= 0) speedKmh = 30;
        const timeHours = distanceKm / speedKmh;
        const timeMinutes = Math.round(timeHours * 60);

        return {
            minutes: timeMinutes,
            text: timeMinutes < 1 ? '🚶 Менее минуты' :
                  timeMinutes === 1 ? '🕐 1 минута' :
                  timeMinutes < 5 ? `🕐 ${timeMinutes} минуты` :
                  `🕐 ${timeMinutes} минут`
        };
    }

    // Форматировать расстояние
    formatDistance(km) {
        if (km < 0.1) return 'Менее 100 м';
        if (km < 1) return Math.round(km * 1000) + ' м';
        return km.toFixed(1) + ' км';
    }

    // Получить HTML карточку ближайшего водителя
    getNearbyDriverCard(driver) {
        const distanceText = this.formatDistance(driver.distance);
        const etaText = driver.eta.text;

        return `
            <div class="nearby-driver-card" onclick="showDriverOnMap(${driver.driverId})">
                <div class="driver-card-header">
                    <div class="driver-card-avatar">
                        <i class="fas fa-user-tie"></i>
                    </div>
                    <div class="driver-card-info">
                        <div class="driver-card-name">
                            ${driver.verified ? '✅' : ''} ${driver.name}
                        </div>
                        <div class="driver-card-route">${driver.route}</div>
                        <div class="driver-card-rating">⭐ ${driver.rating || '—'}</div>
                    </div>
                    <div class="driver-card-distance">
                        <div class="distance-value">${distanceText}</div>
                        <div class="distance-eta">${etaText}</div>
                        <div class="distance-speed">🚗 ${Math.round(driver.position.speed || 30)} км/ч</div>
                    </div>
                </div>
                <div class="driver-card-footer">
                    <div class="driver-vehicle">
                        🚐 ${driver.vehicle?.model || '—'} ${driver.vehicle?.number || '—'}
                    </div>
                    <button class="btn-find-route" onclick="event.stopPropagation(); findRouteToDriver(${driver.driverId})">
                        🧭 Проложить маршрут
                    </button>
                </div>
            </div>
        `;
    }

    // Показать на карте
    showOnMap(mapInstance) {
        if (!mapInstance) return;

        // Очищаем старые маркеры
        this.driverMarkers.forEach(m => mapInstance.removeLayer(m));
        this.driverMarkers = [];

        // Маркер пассажира
        if (this.passengerMarker) {
            mapInstance.removeLayer(this.passengerMarker);
        }

        if (this.passengerPosition) {
            this.passengerMarker = L.marker([this.passengerPosition.lat, this.passengerPosition.lng], {
                icon: L.divIcon({
                    className: 'passenger-marker',
                    html: `<div style="
                        width: 36px; height: 36px;
                        background: #3498db;
                        border-radius: 50%;
                        border: 4px solid white;
                        box-shadow: 0 0 20px rgba(52,152,219,0.5);
                        display: flex; align-items: center; justify-content: center;
                        font-size: 18px;
                    ">🧑</div>`,
                    iconSize: [36, 36],
                    iconAnchor: [18, 18]
                })
            })
            .addTo(mapInstance)
            .bindPopup('<b>📍 Вы здесь</b>').openPopup();
        }

        // Маркеры водителей
        this.nearbyDrivers.forEach((driver, index) => {
            const color = index === 0 ? '#27ae60' : index === 1 ? '#f39c12' : '#95a5a6';
            
            const marker = L.marker([driver.position.lat, driver.position.lng], {
                icon: L.divIcon({
                    className: 'driver-marker',
                    html: `<div style="
                        width: 32px; height: 32px;
                        background: ${color};
                        border-radius: 50%;
                        border: 3px solid white;
                        box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                        display: flex; align-items: center; justify-content: center;
                        font-size: 14px; color: white; font-weight: bold;
                    ">${index + 1}</div>`,
                    iconSize: [32, 32],
                    iconAnchor: [16, 16]
                })
            })
            .addTo(mapInstance)
            .bindPopup(`
                <b>${driver.verified ? '✅' : ''} ${driver.name}</b><br>
                🚐 ${driver.route}<br>
                ⭐ ${driver.rating || '—'}<br>
                📏 ${this.formatDistance(driver.distance)}<br>
                ${driver.eta.text}<br>
                🚗 ${Math.round(driver.position.speed || 30)} км/ч<br>
                🚐 ${driver.vehicle?.model || '—'} ${driver.vehicle?.number || '—'}
            `);

            // Линия от пассажира к водителю
            if (this.passengerPosition) {
                L.polyline([
                    [this.passengerPosition.lat, this.passengerPosition.lng],
                    [driver.position.lat, driver.position.lng]
                ], {
                    color: color,
                    weight: 2,
                    opacity: 0.5,
                    dashArray: '5, 10'
                }).addTo(mapInstance);
            }

            this.driverMarkers.push(marker);
        });

        // Центрируем карту
        if (this.nearbyDrivers.length > 0 && this.passengerPosition) {
            const allPoints = [
                [this.passengerPosition.lat, this.passengerPosition.lng],
                ...this.nearbyDrivers.map(d => [d.position.lat, d.position.lng])
            ];
            const bounds = L.latLngBounds(allPoints);
            mapInstance.fitBounds(bounds, { padding: [40, 40] });
        }
    }
}

// Глобальный экземпляр
let passengerGPS = null;

function initPassengerGPS() {
    passengerGPS = new PassengerGPSViewer();
    console.log('✅ GPS просмотрщик пассажира готов');
    return passengerGPS;
}