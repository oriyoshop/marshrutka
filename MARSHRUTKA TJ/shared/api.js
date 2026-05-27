// ============================================
// ОБЩЕЕ API ДЛЯ ВСЕХ ПРИЛОЖЕНИЙ МАРШРУТКА TJ
// Связывает: Админ ↔ Водитель ↔ Пассажир
// ============================================

const API = {
    // Базовый URL (для реального сервера)
    baseUrl: '/api',
    
    // ==========================================
    // ХРАНИЛИЩЕ ДАННЫХ
    // ==========================================
    storage: {
        drivers: [],
        passengers: [],
        routes: [],
        trips: [],
        verifications: [],
        notifications: [],
        settings: {}
    },

    // ==========================================
    // ИНИЦИАЛИЗАЦИЯ
    // ==========================================
    init() {
        const saved = localStorage.getItem('marshrutka_data');
        if (saved) {
            try {
                this.storage = JSON.parse(saved);
                console.log('📦 Данные загружены из localStorage');
            } catch (e) {
                console.error('Ошибка загрузки данных, создаём новые');
                this.loadDemoData();
                this.save();
            }
        } else {
            console.log('📦 Первый запуск, загружаем демо-данные');
            this.loadDemoData();
            this.save();
        }
        console.log('🚐 API Маршрутка TJ готово к работе');
    },

    // ==========================================
    // СОХРАНЕНИЕ
    // ==========================================
    save() {
        try {
            localStorage.setItem('marshrutka_data', JSON.stringify(this.storage));
        } catch (e) {
            console.error('Ошибка сохранения:', e);
        }
    },

    // ==========================================
    // ДЕМО-ДАННЫЕ
    // ==========================================
    loadDemoData() {
        // === ДРАЙВЕРЫ (ВОДИТЕЛИ) ===
        this.storage.drivers = [
            {
                id: 1,
                name: "Шерали Каримов",
                phone: "+992 93 123 45 67",
                email: "sherali@mail.tj",
                password: "123456",
                route: "Маршрут 2",
                rating: 4.8,
                status: "active",
                verified: true,
                verifiedBy: "Ганиев Хочимирзо",
                verifiedDate: "2024-01-15",
                trips: 1248,
                balance: 12500,
                lastPosition: null,
                lastUpdate: null,
                documents: {
                    passport: "A1234567",
                    license: "DL-987654",
                    vehicleReg: "1234 AB"
                },
                vehicle: {
                    model: "Mercedes Sprinter",
                    number: "1234 AB",
                    color: "Белый",
                    year: 2020,
                    seats: 20
                }
            },
            {
                id: 2,
                name: "Фарход Рахимов",
                phone: "+992 90 987 65 43",
                email: "farhod@mail.tj",
                password: "123456",
                route: "Маршрут 1",
                rating: 4.7,
                status: "active",
                verified: true,
                verifiedBy: "Ганиев Хочимирзо",
                verifiedDate: "2024-02-20",
                trips: 856,
                balance: 8900,
                lastPosition: null,
                lastUpdate: null,
                documents: {
                    passport: "B7654321",
                    license: "DL-123456",
                    vehicleReg: "5678 CD"
                },
                vehicle: {
                    model: "Volkswagen Crafter",
                    number: "5678 CD",
                    color: "Синий",
                    year: 2019,
                    seats: 18
                }
            },
            {
                id: 3,
                name: "Бахром Тошматов",
                phone: "+992 93 555 44 33",
                email: "bahrom@mail.tj",
                password: "123456",
                route: "Маршрут 4",
                rating: 0,
                status: "pending",
                verified: false,
                verifiedBy: null,
                verifiedDate: null,
                trips: 0,
                balance: 0,
                lastPosition: null,
                lastUpdate: null,
                documents: {
                    passport: "C1122334",
                    license: "DL-445566",
                    vehicleReg: "9012 EF"
                },
                vehicle: {
                    model: "Ford Transit",
                    number: "9012 EF",
                    color: "Красный",
                    year: 2021,
                    seats: 15
                }
            },
            {
                id: 4,
                name: "Джамшед Умаров",
                phone: "+992 93 777 88 99",
                email: "jamshed@mail.tj",
                password: "123456",
                route: "Маршрут 5",
                rating: 4.6,
                status: "active",
                verified: true,
                verifiedBy: "Ганиев Хочимирзо",
                verifiedDate: "2024-03-10",
                trips: 645,
                balance: 7800,
                lastPosition: null,
                lastUpdate: null,
                documents: {
                    passport: "D9988776",
                    license: "DL-778899",
                    vehicleReg: "3456 GH"
                },
                vehicle: {
                    model: "Hyundai County",
                    number: "3456 GH",
                    color: "Зелёный",
                    year: 2020,
                    seats: 22
                }
            },
            {
                id: 5,
                name: "Рашид Саидов",
                phone: "+992 93 111 22 33",
                email: "rashid@mail.tj",
                password: "123456",
                route: "Маршрут 7",
                rating: 4.0,
                status: "blocked",
                verified: true,
                verifiedBy: "Ганиев Хочимирзо",
                verifiedDate: "2024-01-20",
                trips: 100,
                balance: 1500,
                lastPosition: null,
                lastUpdate: null,
                documents: {
                    passport: "E5544332",
                    license: "DL-112233",
                    vehicleReg: "7890 IJ"
                },
                vehicle: {
                    model: "Mercedes Sprinter",
                    number: "7890 IJ",
                    color: "Жёлтый",
                    year: 2018,
                    seats: 20
                }
            }
        ];

        // === ПАССАЖИРЫ ===
        this.storage.passengers = [
            {
                id: 1,
                name: "Алишер Наврузов",
                phone: "+992 90 111 22 33",
                email: "alisher@mail.tj",
                password: "123456",
                trips: 45,
                rating: 4.8,
                language: "ru",
                favorites: [1, 3]
            },
            {
                id: 2,
                name: "Мадина Хамраева",
                phone: "+992 93 444 55 66",
                email: "madina@mail.tj",
                password: "123456",
                trips: 23,
                rating: 4.9,
                language: "tj",
                favorites: [2]
            },
            {
                id: 3,
                name: "John Smith",
                phone: "+992 91 777 88 99",
                email: "john@mail.tj",
                password: "123456",
                trips: 12,
                rating: 4.7,
                language: "en",
                favorites: [5, 7]
            }
        ];

        // === МАРШРУТЫ ===
        this.storage.routes = [
            {
                id: 1,
                number: "1",
                from: "Центральный базар",
                to: "Сабзавоз",
                price: 3,
                interval: "15-20 мин",
                duration: "20-25 мин",
                stops: [
                    "Центральный базар",
                    "Площадь Дусти",
                    "Маркази савдо",
                    "Улица Рудаки",
                    "Сабзавоз"
                ],
                coords: { lat: 38.58, lng: 68.78 },
                status: "active",
                drivers: 2,
                startTime: "06:00",
                endTime: "22:00"
            },
            {
                id: 2,
                number: "2",
                from: "Шахристан",
                to: "Проспект Рудаки",
                price: 3,
                interval: "10-15 мин",
                duration: "15-20 мин",
                stops: [
                    "Шахристан",
                    "Центральный базар",
                    "Площадь Дусти",
                    "Проспект Рудаки"
                ],
                coords: { lat: 38.59, lng: 68.77 },
                status: "active",
                drivers: 3,
                startTime: "06:00",
                endTime: "23:00"
            },
            {
                id: 3,
                number: "4",
                from: "Городской парк",
                to: "Школа №1",
                price: 3,
                interval: "25-30 мин",
                duration: "25-30 мин",
                stops: [
                    "Городской парк",
                    "Улица Навруз",
                    "Больница",
                    "Школа №1"
                ],
                coords: { lat: 38.57, lng: 68.79 },
                status: "active",
                drivers: 1,
                startTime: "06:30",
                endTime: "21:00"
            },
            {
                id: 4,
                number: "5",
                from: "Улица Навруз",
                to: "Сельхозпредприятие",
                price: 4,
                interval: "30-40 мин",
                duration: "30-35 мин",
                stops: [
                    "Улица Навруз",
                    "Городской парк",
                    "Сельхозпредприятие"
                ],
                coords: { lat: 38.56, lng: 68.80 },
                status: "active",
                drivers: 1,
                startTime: "07:00",
                endTime: "20:00"
            },
            {
                id: 5,
                number: "7",
                from: "Ж/Д Вокзал",
                to: "Международный аэропорт",
                price: 5,
                interval: "20-25 мин",
                duration: "25-30 мин",
                stops: [
                    "Ж/Д Вокзал",
                    "Центр",
                    "Проспект Рудаки",
                    "Аэропорт"
                ],
                coords: { lat: 38.55, lng: 68.81 },
                status: "active",
                drivers: 2,
                startTime: "05:00",
                endTime: "00:00"
            }
        ];

        // === ПОЕЗДКИ ===
        this.storage.trips = [
            { id: 1, routeId: 2, driverId: 1, passengerId: 1, price: 9, passengers: 3, status: "completed", time: "2024-03-15 10:30", from: "Шахристан", to: "Проспект Рудаки" },
            { id: 2, routeId: 1, driverId: 2, passengerId: 2, price: 15, passengers: 5, status: "completed", time: "2024-03-15 11:00", from: "Центральный базар", to: "Сабзавоз" },
            { id: 3, routeId: 4, driverId: 4, passengerId: 3, price: 8, passengers: 2, status: "completed", time: "2024-03-15 12:15", from: "Улица Навруз", to: "Сельхозпредприятие" },
            { id: 4, routeId: 2, driverId: 1, passengerId: 1, price: 12, passengers: 4, status: "completed", time: "2024-03-15 14:00", from: "Центральный базар", to: "Шахристан" },
            { id: 5, routeId: 5, driverId: 5, passengerId: 3, price: 10, passengers: 2, status: "cancelled", time: "2024-03-15 15:30", from: "Ж/Д Вокзал", to: "Аэропорт" }
        ];

        // === ЗАЯВКИ НА ВЕРИФИКАЦИЮ ===
        this.storage.verifications = [
            {
                id: 1,
                driverId: 3,
                driverName: "Бахром Тошматов",
                driverPhone: "+992 93 555 44 33",
                status: "pending",
                documents: ["Паспорт: C1122334", "Вод. удостоверение: DL-445566", "Техпаспорт: 9012 EF"],
                submittedDate: new Date().toISOString(),
                message: "Здравствуйте! Хочу присоединиться к вашей системе. Отправил все необходимые документы. Готов начать работу.",
                vehicle: "Ford Transit 9012 EF (Красный, 2021)"
            }
        ];

        // === УВЕДОМЛЕНИЯ ===
        this.storage.notifications = [
            {
                id: 1,
                type: "verification_request",
                title: "🔔 Новая заявка на верификацию!",
                message: "Водитель Бахром Тошматов подал заявку. Ford Transit 9012 EF",
                driverId: 3,
                driverName: "Бахром Тошматов",
                read: false,
                time: new Date().toLocaleString('ru-RU')
            },
            {
                id: 2,
                type: "system",
                title: "📢 Система запущена",
                message: "Все модули работают в штатном режиме",
                read: false,
                time: new Date().toLocaleString('ru-RU')
            }
        ];

        // === НАСТРОЙКИ ===
        this.storage.settings = {
            systemName: "Маршрутка TJ",
            currency: "TJS",
            language: "ru",
            commissionRate: 10,
            maxDriversPerRoute: 5,
            minRating: 3.0
        };
    },

    // ==========================================
    // АВТОРИЗАЦИЯ
    // ==========================================
    login(type, email, password) {
        const users = type === 'driver' ? this.storage.drivers : this.storage.passengers;
        const user = users.find(u => u.email === email && u.password === password);
        
        if (user) {
            if (type === 'driver' && user.status === 'blocked') {
                return { 
                    success: false, 
                    message: '🚫 Ваш аккаунт заблокирован. Свяжитесь с администратором.' 
                };
            }
            return { 
                success: true, 
                user: { ...user, password: undefined } 
            };
        }
        
        return { 
            success: false, 
            message: '❌ Неверный email или пароль. Попробуйте ещё раз.' 
        };
    },

    // ==========================================
    // РЕГИСТРАЦИЯ ВОДИТЕЛЯ
    // ==========================================
    registerDriver(data) {
        // Проверка существующего
        const exists = this.storage.drivers.find(
            d => d.email === data.email || d.phone === data.phone
        );
        
        if (exists) {
            return { 
                success: false, 
                message: 'Водитель с таким email или телефоном уже зарегистрирован' 
            };
        }

        const newDriver = {
            id: this.storage.drivers.length + 1,
            name: data.name,
            phone: data.phone,
            email: data.email,
            password: data.password,
            route: "Не назначен",
            rating: 0,
            status: "pending",
            verified: false,
            verifiedBy: null,
            verifiedDate: null,
            trips: 0,
            balance: 0,
            lastPosition: null,
            lastUpdate: null,
            documents: {
                passport: data.passport || "",
                license: data.license || "",
                vehicleReg: data.vehicleReg || ""
            },
            vehicle: {
                model: data.vehicleModel || "",
                number: data.vehicleNumber || "",
                color: data.vehicleColor || "Белый",
                year: data.vehicleYear || 2024,
                seats: data.vehicleSeats || 18
            }
        };

        this.storage.drivers.push(newDriver);

        // Создаём заявку на верификацию
        const verification = {
            id: this.storage.verifications.length + 1,
            driverId: newDriver.id,
            driverName: newDriver.name,
            driverPhone: newDriver.phone,
            status: "pending",
            documents: [
                `Паспорт: ${newDriver.documents.passport}`,
                `Вод. удостоверение: ${newDriver.documents.license}`,
                `Техпаспорт: ${newDriver.documents.vehicleReg}`
            ],
            submittedDate: new Date().toISOString(),
            message: data.message || "Прошу верифицировать мой аккаунт для работы в системе",
            vehicle: `${newDriver.vehicle.model} ${newDriver.vehicle.number} (${newDriver.vehicle.color}, ${newDriver.vehicle.year})`
        };

        this.storage.verifications.push(verification);

        // Уведомление админу
        const notification = {
            id: this.storage.notifications.length + 1,
            type: "verification_request",
            title: "🔔 Новая заявка на верификацию!",
            message: `${newDriver.name} хочет присоединиться к системе.\nТранспорт: ${newDriver.vehicle.model} ${newDriver.vehicle.number}\nТелефон: ${newDriver.phone}`,
            driverId: newDriver.id,
            driverName: newDriver.name,
            read: false,
            time: new Date().toLocaleString('ru-RU')
        };

        this.storage.notifications.unshift(notification);
        this.save();

        return { 
            success: true, 
            driver: { ...newDriver, password: undefined },
            message: '✅ Регистрация успешна! Ваша заявка отправлена администратору. Ожидайте верификации.'
        };
    },

    // ==========================================
    // РЕГИСТРАЦИЯ ПАССАЖИРА
    // ==========================================
    registerPassenger(data) {
        const exists = this.storage.passengers.find(
            p => p.email === data.email || p.phone === data.phone
        );
        
        if (exists) {
            return { 
                success: false, 
                message: 'Пользователь с таким email или телефоном уже существует' 
            };
        }

        const newPassenger = {
            id: this.storage.passengers.length + 1,
            name: data.name,
            phone: data.phone,
            email: data.email,
            password: data.password,
            trips: 0,
            rating: 5.0,
            language: data.language || "ru",
            favorites: []
        };

        this.storage.passengers.push(newPassenger);
        this.save();

        return { 
            success: true, 
            passenger: { ...newPassenger, password: undefined },
            message: '✅ Регистрация успешна! Добро пожаловать в Маршрутка TJ! 🚐'
        };
    },

    // ==========================================
    // ВЕРИФИКАЦИЯ ВОДИТЕЛЯ (ДЛЯ АДМИНА)
    // ==========================================
    verifyDriver(driverId, adminName, approve = true) {
        const driver = this.storage.drivers.find(d => d.id === driverId);
        if (!driver) {
            return { success: false, message: 'Водитель не найден' };
        }

        driver.verified = approve;
        driver.status = approve ? "active" : "rejected";
        driver.verifiedBy = approve ? adminName : null;
        driver.verifiedDate = approve ? new Date().toISOString().split('T')[0] : null;

        // Обновляем заявку
        const verification = this.storage.verifications.find(v => v.driverId === driverId && v.status === 'pending');
        if (verification) {
            verification.status = approve ? "approved" : "rejected";
            verification.reviewedBy = adminName;
            verification.reviewedDate = new Date().toISOString();
        }

        // Уведомление
        const notification = {
            id: this.storage.notifications.length + 1,
            type: approve ? "verification_approved" : "verification_rejected",
            title: approve ? "✅ Верификация одобрена!" : "❌ Верификация отклонена",
            message: approve 
                ? `Администратор ${adminName} подтвердил ваш аккаунт. Теперь вы можете принимать заказы и начинать работу!`
                : `К сожалению, ваша заявка отклонена администратором ${adminName}. Свяжитесь с поддержкой для уточнения причин.`,
            driverId: driverId,
            driverName: driver.name,
            read: false,
            time: new Date().toLocaleString('ru-RU')
        };

        this.storage.notifications.unshift(notification);
        this.save();

        return { 
            success: true, 
            driver: { ...driver, password: undefined },
            message: approve 
                ? `✅ Водитель «${driver.name}» верифицирован!` 
                : `❌ Верификация «${driver.name}» отклонена`
        };
    },

    // ==========================================
    // ПОЛУЧИТЬ ПРОВЕРЕННЫХ ВОДИТЕЛЕЙ
    // ==========================================
    getVerifiedDrivers() {
        return this.storage.drivers.filter(d => d.verified && d.status === 'active');
    },

    // ==========================================
    // ПОЛУЧИТЬ ЗАЯВКИ НА ВЕРИФИКАЦИЮ
    // ==========================================
    getVerificationRequests() {
        return this.storage.verifications.filter(v => v.status === 'pending');
    },

    // ==========================================
    // УВЕДОМЛЕНИЯ
    // ==========================================
    getAdminNotifications() {
        return this.storage.notifications.filter(n => !n.read);
    },

    getUnreadCount() {
        return this.storage.notifications.filter(n => !n.read).length;
    },

    markNotificationRead(notificationId) {
        const notification = this.storage.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.save();
        }
    },

    markAllNotificationsRead() {
        this.storage.notifications.forEach(n => n.read = true);
        this.save();
    },

    // ==========================================
    // ПОЕЗДКИ
    // ==========================================
    createTrip(tripData) {
        const newTrip = {
            id: this.storage.trips.length + 1,
            routeId: tripData.routeId,
            driverId: tripData.driverId,
            passengerId: tripData.passengerId,
            price: tripData.price,
            passengers: tripData.passengers || 1,
            status: "active",
            time: new Date().toISOString(),
            from: tripData.from,
            to: tripData.to
        };

        this.storage.trips.push(newTrip);

        // Обновляем счётчики
        const driver = this.storage.drivers.find(d => d.id === tripData.driverId);
        if (driver) {
            driver.trips = (driver.trips || 0) + 1;
            driver.balance = (driver.balance || 0) + tripData.price;
        }

        const passenger = this.storage.passengers.find(p => p.id === tripData.passengerId);
        if (passenger) {
            passenger.trips = (passenger.trips || 0) + 1;
        }

        this.save();
        return { success: true, trip: newTrip };
    },

    // ==========================================
    // СТАТИСТИКА
    // ==========================================
    getStats() {
        const drivers = this.storage.drivers;
        const passengers = this.storage.passengers;
        const routes = this.storage.routes;
        const trips = this.storage.trips;

        let totalEarnings = 0;
        trips.forEach(t => totalEarnings += (t.price || 0));

        return {
            totalDrivers: drivers.length,
            verifiedDrivers: drivers.filter(d => d.verified).length,
            activeDrivers: drivers.filter(d => d.status === 'active').length,
            blockedDrivers: drivers.filter(d => d.status === 'blocked').length,
            pendingDrivers: drivers.filter(d => d.status === 'pending').length,
            totalPassengers: passengers.length,
            totalRoutes: routes.length,
            totalTrips: trips.length,
            totalEarnings: totalEarnings,
            commissionEarnings: Math.round(totalEarnings * (this.storage.settings.commissionRate || 10) / 100),
            pendingVerifications: this.getVerificationRequests().length,
            unreadNotifications: this.getUnreadCount()
        };
    },

    // ==========================================
    // AI АССИСТЕНТ ДЛЯ ТУРИСТОВ
    // ==========================================
    getTouristAssistant(query, language = 'ru') {
        const responses = {
            ru: {
                greeting: "Здравствуйте! 👋 Я ваш AI-ассистент по маршруткам Таджикистана. Чем могу помочь?",
                help: "🚐 **Что я умею:**\n\n• Найти маршрут до нужного места\n• Узнать стоимость проезда\n• Показать расписание\n• Найти ближайшую остановку\n• Рассказать о достопримечательностях\n\nПросто спросите! Например: «Как доехать до аэропорта?»",
                price: "💰 **Стоимость проезда:**\n\n• Маршруты 1-4: **3 сомони**\n• Маршрут 5: **4 сомони**\n• Маршрут 7 (до аэропорта): **5 сомони**\n\nОплата наличными водителю.",
                attractions: "🏛️ **Популярные места:**\n\n• 🏰 Крепость Гиссар — маршрут 7\n• 🕌 Мечеть Хаджи Якуб — маршрут 1\n• 🌳 Городской парк — маршрут 4\n• 🛍️ Центральный базар — маршруты 1, 2\n• ✈️ Аэропорт — маршрут 7\n• 🚉 Ж/Д Вокзал — маршрут 7",
                airport: "✈️ **До аэропорта:**\n\n🚐 Маршрут 7 «Вокзал-Аэропорт»\n💰 Стоимость: 5 сомони\n🕐 Интервал: 20-25 минут\n⏱️ Время в пути: 25-30 минут\n🕔 Работает: 05:00 - 00:00",
                bazaar: "🛍️ **Центральный базар:**\n\n🚐 Маршруты 1 и 2\n💰 Стоимость: 3 сомони\n🕐 Интервал: 10-20 минут\n🕔 Работает: 06:00 - 22:00",
                notFound: "Извините, я не нашёл информацию по запросу «{query}».\n\nПопробуйте спросить:\n• «Как доехать до аэропорта?»\n• «Сколько стоит проезд?»\n• «Достопримечательности»\n• «Центральный базар»\n• «Маршрут 2»"
            },
            en: {
                greeting: "Hello! 👋 I'm your AI assistant for Tajikistan marshrutkas. How can I help?",
                help: "🚐 **I can help you:**\n\n• Find route to destination\n• Ticket prices\n• Schedule info\n• Nearest stop\n• Tourist attractions\n\nJust ask! Example: «How to get to airport?»",
                price: "💰 **Ticket prices:**\n\n• Routes 1-4: **3 somoni**\n• Route 5: **4 somoni**\n• Route 7 (airport): **5 somoni**\n\nCash payment to driver.",
                attractions: "🏛️ **Popular places:**\n\n• 🏰 Hissar Fortress — Route 7\n• 🕌 Haji Yaqub Mosque — Route 1\n• 🌳 City Park — Route 4\n• 🛍️ Central Bazaar — Routes 1, 2\n• ✈️ Airport — Route 7\n• 🚉 Railway Station — Route 7",
                airport: "✈️ **To Airport:**\n\n🚐 Route 7 «Station-Airport»\n💰 Price: 5 somoni\n🕐 Every 20-25 min\n⏱️ Travel time: 25-30 min\n🕔 Working: 05:00 - 00:00",
                bazaar: "🛍️ **Central Bazaar:**\n\n🚐 Routes 1 and 2\n💰 Price: 3 somoni\n🕐 Every 10-20 min\n🕔 Working: 06:00 - 22:00",
                notFound: "Sorry, I couldn't find info for «{query}».\n\nTry asking:\n• «How to get to airport?»\n• «Ticket prices»\n• «Attractions»\n• «Central Bazaar»\n• «Route 2»"
            },
            tj: {
                greeting: "Салом! 👋 Ман ёрдамчии AI оид ба маршруткаҳои Тоҷикистон. Чӣ хизмат кунам?",
                help: "🚐 **Ман метавонам:**\n\n• Маршрут ёфтан\n• Нархи чипта\n• Ҷадвали вақт\n• Истгоҳи наздиктарин\n• Ҷойҳои таърихӣ\n\nТанҳо пурсед! Масалан: «Ба фурудгоҳ чӣ тавр равам?»",
                price: "💰 **Нархи чипта:**\n\n• Маршрутҳои 1-4: **3 сомонӣ**\n• Маршрути 5: **4 сомонӣ**\n• Маршрути 7 (фурудгоҳ): **5 сомонӣ**\n\nПардохти нақд ба ронанда.",
                attractions: "🏛️ **Ҷойҳои машҳур:**\n\n• 🏰 Қалъаи Ҳисор — Маршрути 7\n• 🕌 Масҷиди Ҳоҷӣ Яъқуб — Маршрути 1\n• 🌳 Боғи шаҳрӣ — Маршрути 4\n• 🛍️ Бозори марказӣ — Маршрутҳои 1, 2\n• ✈️ Фурудгоҳ — Маршрути 7\n• 🚉 Вокзали Р/О — Маршрути 7",
                airport: "✈️ **Ба фурудгоҳ:**\n\n🚐 Маршрути 7 «Вокзал-Фурудгоҳ»\n💰 Нарх: 5 сомонӣ\n🕐 Ҳар 20-25 дақиқа\n⏱️ Вақти сафар: 25-30 дақ\n🕔 Кор мекунад: 05:00 - 00:00",
                bazaar: "🛍️ **Бозори марказӣ:**\n\n🚐 Маршрутҳои 1 ва 2\n💰 Нарх: 3 сомонӣ\n🕐 Ҳар 10-20 дақиқа\n🕔 Кор мекунад: 06:00 - 22:00",
                notFound: "Бубахшед, ман маълумотро барои «{query}» наёфтам.\n\nКӯшиш кунед пурсед:\n• «Ба фурудгоҳ чӣ тавр равам?»\n• «Нархи чипта чанд аст?»\n• «Ҷойҳои таърихӣ»\n• «Бозори марказӣ»\n• «Маршрути 2»"
            }
        };

        const lang = responses[language] ? language : 'ru';
        const r = responses[lang];
        const q = query.toLowerCase().trim();

        // Приветствия
        if (q.match(/^(привет|здравств|салом|hello|hi|добр|хай)/)) {
            return { type: 'text', content: r.greeting };
        }

        // Помощь
        if (q.includes('помощь') || q.includes('помоги') || q.includes('что ты умеешь') || 
            q.includes('help') || q.includes('кӯмак') || q.includes('чи кор карда метони')) {
            return { type: 'text', content: r.help };
        }

        // Цены
        if (q.includes('цена') || q.includes('стоимость') || q.includes('сколько стоит') || 
            q.includes('price') || q.includes('cost') || q.includes('нарх') || q.includes('чанд пул')) {
            return { type: 'text', content: r.price };
        }

        // Аэропорт
        if (q.includes('аэропорт') || q.includes('airport') || q.includes('фурудгоҳ') || q.includes('фурудгох')) {
            return { type: 'route', content: r.airport, routeId: 5 };
        }

        // Базар
        if (q.includes('базар') || q.includes('bazaar') || q.includes('market') || q.includes('бозор')) {
            return { type: 'route', content: r.bazaar, routeId: 1 };
        }

        // Вокзал
        if (q.includes('вокзал') || q.includes('station') || q.includes('поезд') || q.includes('train')) {
            const route = this.storage.routes.find(r => r.number === "7");
            return { type: 'route', content: `🚉 **Ж/Д Вокзал:**\n\n🚐 Маршрут 7\n💰 ${route?.price || 5} сомони\n🕐 ${route?.interval || '20-25 мин'}`, routeId: 5 };
        }

        // Достопримечательности / туризм
        if (q.includes('достопримечатель') || q.includes('турист') || q.includes('куда сходить') || 
            q.includes('что посмотреть') || q.includes('attractions') || q.includes('tourism') ||
            q.includes('таърих') || q.includes('сайёҳ')) {
            return { type: 'text', content: r.attractions };
        }

        // Парк
        if (q.includes('парк') || q.includes('park') || q.includes('боғ') || q.includes('бог')) {
            const route = this.storage.routes.find(r => r.number === "4");
            return { type: 'route', content: `🌳 **Городской парк:**\n\n🚐 Маршрут 4\n💰 ${route?.price || 3} сомони\n🕐 ${route?.interval || '25-30 мин'}`, routeId: 3 };
        }

        // Конкретный маршрут
        const routeMatch = q.match(/маршрут[^\d]*(\d+)|route[^\d]*(\d+)/i);
        if (routeMatch) {
            const routeNum = routeMatch[1] || routeMatch[2];
            const route = this.storage.routes.find(r => r.number === routeNum);
            if (route) {
                return {
                    type: 'route',
                    content: `🚐 **Маршрут ${route.number}:** ${route.from} → ${route.to}\n\n💰 Цена: ${route.price} сомони\n🕐 Интервал: ${route.interval}\n⏱️ В пути: ${route.duration}\n🕔 Работает: ${route.startTime} - ${route.endTime}\n📍 Остановки: ${route.stops.join(' → ')}`,
                    routeId: route.id
                };
            }
        }

        // Поиск по остановкам и названиям
        for (let route of this.storage.routes) {
            const allText = `${route.from} ${route.to} ${route.stops.join(' ')} ${route.number}`.toLowerCase();
            if (allText.includes(q)) {
                return {
                    type: 'route',
                    content: `🚐 **Маршрут ${route.number}:** ${route.from} → ${route.to}\n\n💰 Цена: ${route.price} сомони\n🕐 Интервал: ${route.interval}\n⏱️ В пути: ${route.duration}\n📍 Остановки: ${route.stops.join(' → ')}`,
                    routeId: route.id
                };
            }
        }

        // Ничего не найдено
        return { type: 'text', content: r.notFound.replace('{query}', query) };
    }
};

// ==========================================
// АВТОЗАПУСК
// ==========================================
API.init();

// Делаем доступным глобально
window.API = API;

console.log('✅ API Маршрутка TJ полностью загружено и готово!');
console.log('📊 Статистика:', API.getStats());