/**
 * EyeRoute - Офтальмологическая информационная система
 * Основной файл JavaScript с полной функциональностью
 * 
 * ========== СОДЕРЖАНИЕ ==========
 * 1. Глобальные переменные и настройки
 * 2. Словарь переводов (3 языка)
 * 3. Функции перевода и доступности
 * 4. Инициализация приложения
 * 5. Управление ролями и доступом
 * 6. Загрузка страниц
 * 7. Функции для каждой страницы
 *    - Дашборд (пациенты)
 *    - Чек-лист с калькулятором ИОЛ
 *    - Загрузка файлов
 *    - Запись на прием
 *    - Блог с аватарками
 *    - Модерация с детальным чек-листом
 *    - Просмотр пациента
 * 8. Синхронизация и уведомления
 * ================================
 */

// Ждем полной загрузки DOM перед инициализацией
document.addEventListener('DOMContentLoaded', function() {
    
    // ========== 1. ПОЛУЧЕНИЕ ЭЛЕМЕНТОВ DOM ==========
    
    // Элементы экрана авторизации
    const authScreen = document.getElementById('authScreen');
    const mainApp = document.getElementById('mainApp');
    const loginForm = document.getElementById('loginForm');
    const roleButtons = document.querySelectorAll('.role-btn');
    
    // Элементы шапки
    const roleIndicator = document.getElementById('roleIndicator');
    const logoutBtn = document.getElementById('logoutBtn');
    
    // Элементы синхронизации
    const syncBtn = document.getElementById('syncBtn');
    const syncBadge = document.getElementById('syncBadge');
    const offlineStatus = document.getElementById('offlineStatus');
    
    // Элементы контента и навигации
    const content = document.getElementById('content');
    const navItems = document.querySelectorAll('.nav-item');
    const surgeonMenu = document.getElementById('surgeonMenu');
    const patientMenu = document.getElementById('patientMenu');
    
    // Элементы языкового меню
    const langBtn = document.getElementById('langBtn');
    const langDropdown = document.getElementById('langDropdown');
    const langCurrent = document.querySelector('.lang-current');
    const langOptions = document.querySelectorAll('.lang-option');
    
    // Элементы меню доступности
    const visionBtn = document.getElementById('visionBtn');
    const accessibilityDropdown = document.getElementById('accessibilityDropdown');
    const highContrastToggle = document.getElementById('highContrastToggle');
    const largeTextToggle = document.getElementById('largeTextToggle');
    const daltonismToggle = document.getElementById('daltonismToggle');
    const voiceoverToggle = document.getElementById('voiceoverToggle');
    
    // Кнопки пресетов для дальтоников
    const protanopiaPreset = document.getElementById('protanopiaPreset');
    const deuteranopiaPreset = document.getElementById('deuteranopiaPreset');
    const tritanopiaPreset = document.getElementById('tritanopiaPreset');
    const resetAccessibility = document.getElementById('resetAccessibility');
    
    // Элементы поддержки
    const supportBtn = document.getElementById('supportBtn');
    const supportWindow = document.getElementById('supportWindow');
    const closeSupportBtn = document.getElementById('closeSupportBtn');
    const supportInput = document.getElementById('supportInput');
    const sendSupportMsg = document.getElementById('sendSupportMsg');
    const supportMessages = document.getElementById('supportMessages');
    
    // ========== 2. ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ==========
    
    let currentRole = 'feldsher';           // Текущая роль (feldsher, surgeon, patient)
    let isOnline = navigator.onLine;         // Статус подключения к интернету
    let syncQueue = [];                      // Очередь данных для синхронизации
    let currentLang = 'ru';                   // Текущий язык (ru, sah, en)
    let speechSynth = window.speechSynthesis; // API для озвучивания текста
    
    // Данные пациентов (временное хранилище)
    let patients = [
        { 
            id: 1, 
            name: 'Иванов Иван Иванович', 
            age: 65, 
            status: 'red',
            diagnosis: 'Катаракта обоих глаз',
            snils: '123-456-789 00',
            passport: '4500 123456',
            birthDate: '1960-03-15',
            policy: '1234567890123456',
            lastVisit: '10.03.2025',
            checklist: {
                'blood': false,
                'biochemistry': false,
                'coagulogram': false,
                'ecg': false,
                'fluorography': false,
                'therapist': false,
                'hbs': false,
                'biometry': false,
                'keratotopography': false,
                'ultrasound': false
            }
        },
        { 
            id: 2, 
            name: 'Петров Петр Петрович', 
            age: 72, 
            status: 'yellow',
            diagnosis: 'Начальная катаракта',
            snils: '234-567-890 11',
            passport: '4600 234567',
            birthDate: '1953-05-20',
            policy: '2345678901234567',
            lastVisit: '12.03.2025',
            checklist: {
                'blood': true,
                'biochemistry': true,
                'coagulogram': false,
                'ecg': true,
                'fluorography': true,
                'therapist': false,
                'hbs': false,
                'biometry': false,
                'keratotopography': false,
                'ultrasound': false
            }
        },
        { 
            id: 3, 
            name: 'Сидорова Мария Ивановна', 
            age: 58, 
            status: 'green',
            diagnosis: 'Послеоперационный период',
            snils: '345-678-901 22',
            passport: '4700 345678',
            birthDate: '1967-08-10',
            policy: '3456789012345678',
            lastVisit: '15.03.2025',
            checklist: {
                'blood': true,
                'biochemistry': true,
                'coagulogram': true,
                'ecg': true,
                'fluorography': true,
                'therapist': true,
                'hbs': true,
                'biometry': true,
                'keratotopography': true,
                'ultrasound': true
            }
        }
    ];
    
    let nextPatientId = 4; // Следующий ID для нового пациента
    
    // Данные авторов для блога
    const authors = {
        1: { 
            name: 'Анна Смирнова', 
            avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
            bio: 'Врач-офтальмолог, стаж 12 лет',
            articles: 24,
            followers: 1250
        },
        2: { 
            name: 'Елена Петрова', 
            avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
            bio: 'Диетолог, эксперт по здоровому питанию',
            articles: 18,
            followers: 890
        },
        3: { 
            name: 'Мария Иванова', 
            avatar: 'https://randomuser.me/api/portraits/women/33.jpg',
            bio: 'Инструктор по гимнастике для глаз',
            articles: 15,
            followers: 670
        },
        4: { 
            name: 'Дмитрий Соколов', 
            avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
            bio: 'Хирург-офтальмолог, профессор',
            articles: 32,
            followers: 2100
        },
        5: { 
            name: 'Екатерина Волкова', 
            avatar: 'https://randomuser.me/api/portraits/women/17.jpg',
            bio: 'Медицинский журналист',
            articles: 27,
            followers: 1560
        }
    };
    
    // Данные статей для блога
    const articles = [
        { 
            id: 1, 
            tab: 'life', 
            titleKey: 'blog.article1.title', 
            excerptKey: 'blog.article1.excerpt', 
            image: 'https://images.unsplash.com/photo-1587613865763-4b8b0d19e8ab?w=400', 
            date: '2025-03-15', 
            views: 1245, 
            likes: 87,
            authorId: 1,
            comments: 23
        },
        { 
            id: 2, 
            tab: 'life', 
            titleKey: 'blog.article2.title', 
            excerptKey: 'blog.article2.excerpt', 
            image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400', 
            date: '2025-03-12', 
            views: 987, 
            likes: 56,
            authorId: 2,
            comments: 12
        },
        { 
            id: 3, 
            tab: 'life', 
            titleKey: 'blog.article3.title', 
            excerptKey: 'blog.article3.excerpt', 
            image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400', 
            date: '2025-03-10', 
            views: 2134, 
            likes: 156,
            authorId: 3,
            comments: 45
        },
        { 
            id: 4, 
            tab: 'professional', 
            titleKey: 'blog.article4.title', 
            excerptKey: 'blog.article4.excerpt', 
            image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400', 
            date: '2025-03-14', 
            views: 892, 
            likes: 67,
            authorId: 4,
            comments: 34
        },
        { 
            id: 5, 
            tab: 'professional', 
            titleKey: 'blog.article5.title', 
            excerptKey: 'blog.article5.excerpt', 
            image: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=400', 
            date: '2025-03-11', 
            views: 745, 
            likes: 45,
            authorId: 5,
            comments: 18
        }
    ];
    
    // ========== 3. СЛОВАРЬ ПЕРЕВОДОВ ==========
    // Полная система локализации на 3 языка
    // Каждый ключ соответствует атрибуту data-i18n в HTML
    
    const translations = {
        // ===== РУССКИЙ ЯЗЫК =====
        ru: {
            // Общие элементы приложения
            'app.title': 'EyeRoute',
            'nav.patients': 'Пациенты',
            'nav.checklist': 'Чек-лист',
            'nav.media': 'Медиатека',
            'nav.appointment': 'Запись на прием',
            'nav.blog': 'Блог/Новости',
            'nav.moderation': 'Модерация',
            'nav.status': 'Мой статус',
            'status.online': 'Работа офлайн',
            'status.online.active': 'Работа онлайн',
            
            // Экран авторизации
            'login.title': 'Вход в систему EyeRoute',
            'login.role.feldsher': 'Районный офтальмолог',
            'login.role.surgeon': 'Хирург (куратор)',
            'login.role.patient': 'Пациент',
            'login.username': 'Логин',
            'login.password': 'Пароль',
            'login.button': 'Войти',
            'login.hint': '* Демо-доступ: нажмите Войти',
            
            // Настройки доступности
            'accessibility.title': 'Настройки доступности',
            'accessibility.highContrast': 'Высокий контраст',
            'accessibility.largeText': 'Крупный текст',
            'accessibility.daltonism': 'Режим для дальтоников',
            'accessibility.voiceover': 'Озвучивание',
            'accessibility.protanopia': 'Протанопия',
            'accessibility.deuteranopia': 'Дейтеранопия',
            'accessibility.tritanopia': 'Тританопия',
            'accessibility.reset': 'Сброс',
            
            // Дашборд (список пациентов)
            'dashboard.title': 'Мои пациенты',
            'dashboard.addPatient': 'Добавить пациента',
            'dashboard.status.red': 'Красный - Срочная подготовка, требуется немедленное вмешательство',
            'dashboard.status.yellow': 'Желтый - Плановая подготовка, ожидание анализов',
            'dashboard.status.green': 'Зеленый - Полностью готов к операции',
            'dashboard.filter.all': 'Все',
            'dashboard.filter.red': 'Красный',
            'dashboard.filter.yellow': 'Желтый',
            'dashboard.filter.green': 'Зеленый',
            'dashboard.offline.waiting': 'Ожидают отправки:',
            'dashboard.offline.send': 'Отправить',
            'dashboard.no.patients': 'Нет пациентов',
            'dashboard.patient.added': 'Пациент успешно добавлен',
            
            // Чек-лист подготовки
            'checklist.title': 'Чек-лист подготовки к операции',
            'checklist.selectPatient': '— Выберите пациента —',
            'checklist.patientData': 'Данные пациента',
            'checklist.snils': 'СНИЛС',
            'checklist.passport': 'Паспорт',
            'checklist.age': 'Возраст',
            'checklist.birthDate': 'Дата рождения',
            'checklist.policy': 'Полис',
            'checklist.diagnosis': 'Диагноз',
            'checklist.requiredTests': 'Необходимые анализы и исследования',
            'checklist.save': 'Сохранить и отправить',
            'checklist.print': 'Распечатать',
            'checklist.note': 'После сохранения пациент получит уведомление о необходимых анализах',
            'checklist.saved': 'Чек-лист сохранен и отправлен пациенту',
            'checklist.test.blood': 'Общий анализ крови',
            'checklist.test.biochemistry': 'Биохимический анализ крови',
            'checklist.test.coagulogram': 'Коагулограмма',
            'checklist.test.ecg': 'ЭКГ',
            'checklist.test.fluorography': 'Флюорография',
            'checklist.test.therapist': 'Осмотр терапевта',
            'checklist.test.hbs': 'HBsAg, Anti-HCV, RW',
            'checklist.test.biometry': 'Оптическая биометрия',
            'checklist.test.keratotopography': 'Кератотопография',
            'checklist.test.ultrasound': 'УЗИ глазного яблока',
            'checklist.required': 'Обязательно',
            
            // Калькулятор ИОЛ
            'iol.title': 'Калькулятор ИОЛ',
            'iol.k1': 'K1 (D)',
            'iol.k2': 'K2 (D)',
            'iol.al': 'AL (мм)',
            'iol.aconst': 'A-const',
            'iol.calculate': 'Рассчитать ИОЛ',
            'iol.srkt': 'SRK/T',
            'iol.holladay': 'Holladay 1',
            'iol.hoffer': 'Hoffer Q',
            'iol.haigis': 'Haigis',
            'iol.prediction': 'прогноз',
            
            // Загрузка файлов
            'uploads.title': 'Загрузка исследований',
            'uploads.dragDrop': 'Перетащите файлы или нажмите для выбора',
            'uploads.hint': '* Поддерживаются форматы: JPG, PNG, PDF, DICOM',
            'uploads.completed': 'Файлы загружены',
            
            // Запись на прием
            'appointment.title': 'Запись на прием к специалисту',
            'appointment.allSpecialties': 'Все специалисты',
            'appointment.ophthalmologist': 'Офтальмолог',
            'appointment.surgeon': 'Хирург',
            'appointment.therapist': 'Терапевт',
            'appointment.diagnostician': 'Диагност',
            'appointment.today': 'Сегодня',
            'appointment.tomorrow': 'Завтра',
            'appointment.thisWeek': 'Эта неделя',
            'appointment.nextWeek': 'Следующая неделя',
            'appointment.bookTitle': 'Запись на прием',
            'appointment.patientInfo': 'Информация о пациенте',
            'appointment.reason.checkup': 'Профилактический осмотр',
            'appointment.reason.complaint': 'Жалобы на зрение',
            'appointment.reason.followup': 'Контрольный осмотр',
            'appointment.reason.results': 'Результаты анализов',
            'appointment.cancel': 'Отмена',
            'appointment.confirm': 'Подтвердить запись',
            'appointment.available': 'Свободен',
            'appointment.busy': 'Занят',
            'appointment.soon': 'Прием через 10 минут',
            'appointment.next': 'Ближайшее окно в 14:30',
            'appointment.experience': 'Стаж {years} лет',
            'appointment.booked': 'Запись подтверждена',
            'appointment.success': 'Вы успешно записаны на прием',
            'appointment.selectTime': 'Пожалуйста, выберите время',
            
            // Блог
            'blog.title': 'Блог и новости',
            'blog.tab.life': 'Для жизни',
            'blog.tab.professional': 'Профсообщество',
            'blog.sort.newest': 'Сначала новые',
            'blog.sort.popular': 'Самые популярные',
            'blog.loadMore': 'Загрузить еще',
            'blog.close': 'Закрыть',
            'blog.readMore': 'Читать далее',
            'blog.views': 'просмотров',
            'blog.likes': 'лайков',
            'blog.share': 'Поделиться',
            'blog.search': 'Поиск по статьям...',
            
            // Статьи блога
            'blog.article1.title': 'Как сохранить зрение за компьютером: 10 правил',
            'blog.article1.excerpt': 'Ежедневная работа за компьютером может навредить зрению. Узнайте, как защитить глаза.',
            'blog.article2.title': 'Питание для здоровья глаз: что нужно есть',
            'blog.article2.excerpt': 'Какие продукты необходимы для поддержания остроты зрения.',
            'blog.article3.title': 'Гимнастика для глаз: 5 эффективных упражнений',
            'blog.article3.excerpt': 'Простой комплекс упражнений для снятия напряжения.',
            'blog.article4.title': 'Новые методики лечения катаракты',
            'blog.article4.excerpt': 'Обзор современных методов хирургического лечения катаракты.',
            'blog.article5.title': 'Современные подходы к лечению глаукомы',
            'blog.article5.excerpt': 'Анализ эффективности различных методов лечения глаукомы.',
            
            // Модерация (для хирурга)
            'surgeon.title': 'Модерация пациентов',
            'surgeon.filter.all': 'Все заявки',
            'surgeon.filter.pending': 'Ожидают проверки',
            'surgeon.filter.approved': 'Одобренные',
            'surgeon.filter.rejected': 'Отклоненные',
            'surgeon.checklist': 'Чек-лист',
            'surgeon.approve': 'Одобрить',
            'surgeon.reject': 'Отклонить',
            'surgeon.view': 'Просмотреть',
            
            // Страница пациента
            'patient.title': 'Статус подготовки к операции',
            'patient.step1': 'Назначение анализов',
            'patient.step1.date': 'Назначено',
            'patient.step2': 'Сдача анализов',
            'patient.step2.status': 'Ожидается сдача:',
            'patient.step3': 'Проверка хирургом',
            'patient.step3.status': 'Ожидает результатов анализов',
            'patient.step4': 'Назначение даты операции',
            'patient.step4.status': 'Будет назначена после проверки',
            'patient.requiredTests': 'Назначенные анализы',
            'patient.nextVisit': 'Следующий визит: сдача крови 25.03.2025 в 09:00',
            'patient.test.completed': 'Выполнен',
            'patient.test.pending': 'Ожидается',
            
            // Поддержка
            'support.title': 'Служба поддержки EyeRoute',
            'support.welcome': 'Здравствуйте! Чем я могу вам помочь?',
            'support.sent': 'Сообщение отправлено',
            
            // Уведомления
            'notification.success': 'Успешно',
            'notification.error': 'Ошибка',
            'notification.info': 'Информация',
            'notification.sync.complete': 'Синхронизация завершена',
            'notification.no.data': 'Нет данных для синхронизации',
            'notification.welcome': 'Добро пожаловать в EyeRoute',
            'notification.page.unavailable': 'Страница недоступна',
            'notification.syncing': 'Синхронизация...'
        },
        
        // ===== ЯКУТСКИЙ ЯЗЫК (САХА ТЫЛА) =====
        sah: {
            // Общие элементы
            'app.title': 'EyeRoute',
            'nav.patients': 'Дьаһалталар',
            'nav.checklist': 'Чиэкис-лиис',
            'nav.media': 'Медиатека',
            'nav.appointment': 'Көрүнэргэ суруйуу',
            'nav.blog': 'Сонуннар/Блог',
            'nav.moderation': 'Модерация',
            'nav.status': 'Миэн статуспар',
            'status.online': 'Офлайн үлэ',
            'status.online.active': 'Онлайн үлэ',
            
            // Авторизация
            'login.title': 'EyeRoute систематыгар киирии',
            'login.role.feldsher': 'Оройуон офтальмолога',
            'login.role.surgeon': 'Хирург (куратор)',
            'login.role.patient': 'Дьаһалта',
            'login.username': 'Логин',
            'login.password': 'Аһарык тыл',
            'login.button': 'Киир',
            'login.hint': '* Демо-доступ: Киир диэн баттаа',
            
            // Доступность
            'accessibility.title': 'Туһаныыны оҥоруу',
            'accessibility.highContrast': 'Үрдүк контраст',
            'accessibility.largeText': 'Улахан тиэкис',
            'accessibility.daltonism': 'Дальтониктарга',
            'accessibility.voiceover': 'Саҥаран ааҕыы',
            'accessibility.protanopia': 'Протанопия',
            'accessibility.deuteranopia': 'Дейтеранопия',
            'accessibility.tritanopia': 'Тританопия',
            'accessibility.reset': 'Төннөрүү',
            
            // Дашборд
            'dashboard.title': 'Миэн дьаһалталарым',
            'dashboard.addPatient': 'Дьаһалта эб',
            'dashboard.status.red': 'Кыһыл - Түргэнник бэлэмнэнии, тута киирэллээх',
            'dashboard.status.yellow': 'Араҕас - Былааннай бэлэмнэнии, анализ кэтэһиитэ',
            'dashboard.status.green': 'От күөҕэ - Операцияҕа толору бэлэм',
            'dashboard.filter.all': 'Барыта',
            'dashboard.filter.red': 'Кыһыл',
            'dashboard.filter.yellow': 'Араҕас',
            'dashboard.filter.green': 'От күөҕэ',
            'dashboard.offline.waiting': 'Ыытыллыахтаахтар:',
            'dashboard.offline.send': 'Ыыт',
            'dashboard.no.patients': 'Дьаһалта суох',
            'dashboard.patient.added': 'Дьаһалта эбилиннэ',
            
            // Чек-лист
            'checklist.title': 'Операцияҕа бэлэмнэнии чиэкис-лииһэ',
            'checklist.selectPatient': '— Дьаһалта тал —',
            'checklist.patientData': 'Дьаһалта дааннайдара',
            'checklist.snils': 'СНИЛС',
            'checklist.passport': 'Паспорт',
            'checklist.age': 'Сааһа',
            'checklist.birthDate': 'Төрөөбүт күнэ',
            'checklist.policy': 'Полис',
            'checklist.diagnosis': 'Диагноз',
            'checklist.requiredTests': 'Наадалаах анализтар',
            'checklist.save': 'Бигэргэт',
            'checklist.print': 'Бэчээттээ',
            'checklist.note': 'Бигэргэттэххинэ пациентка анализтар туһунан биллэрии барар',
            'checklist.saved': 'Чиэкис-лиис бигэргэннэ',
            'checklist.test.blood': 'Хаан аналиһа',
            'checklist.test.biochemistry': 'Биохимия',
            'checklist.test.coagulogram': 'Коагулограмма',
            'checklist.test.ecg': 'ЭКГ',
            'checklist.test.fluorography': 'Флюорография',
            'checklist.test.therapist': 'Терапевт көрүүтэ',
            'checklist.test.hbs': 'HBsAg, Anti-HCV, RW',
            'checklist.test.biometry': 'Оптическай биометрия',
            'checklist.test.keratotopography': 'Кератотопография',
            'checklist.test.ultrasound': 'УЗИ',
            
            // Калькулятор ИОЛ
            'iol.title': 'ИОЛ калькулятора',
            'iol.k1': 'K1 (D)',
            'iol.k2': 'K2 (D)',
            'iol.al': 'AL (мм)',
            'iol.aconst': 'A-const',
            'iol.calculate': 'ИОЛ аах',
            
            // Загрузка файлов
            'uploads.title': 'Чинчийиилэри суруйуу',
            'uploads.dragDrop': 'Файллары көһөр эбэтэр баттаа',
            'uploads.hint': '* JPG, PNG, PDF, DICOM формааттара',
            'uploads.completed': 'Файллар суруйулуннулар',
            
            // Запись на прием
            'appointment.title': 'Врачка көрүнэргэ суруйуу',
            'appointment.allSpecialties': 'Бары специалистар',
            'appointment.ophthalmologist': 'Офтальмолог',
            'appointment.surgeon': 'Хирург',
            'appointment.therapist': 'Терапевт',
            'appointment.diagnostician': 'Диагност',
            'appointment.today': 'Бүгүн',
            'appointment.tomorrow': 'Сарсын',
            'appointment.thisWeek': 'Бу нэдиэлэ',
            'appointment.nextWeek': 'Аныгыскы нэдиэлэ',
            'appointment.bookTitle': 'Көрүнэргэ суруйуу',
            'appointment.patientInfo': 'Дьаһалта туһунан',
            'appointment.reason.checkup': 'Чинчийии',
            'appointment.reason.complaint': 'Көрүүгэ үйэлээх',
            'appointment.reason.followup': 'Контроль',
            'appointment.reason.results': 'Анализ түмүктэрэ',
            'appointment.cancel': 'Салҕаама',
            'appointment.confirm': 'Бигэргэт',
            'appointment.available': 'Босхо',
            'appointment.busy': 'Дьарыктаах',
            'appointment.soon': '10 мүнүүтэннэн',
            'appointment.next': '14:30 кэнники',
            'appointment.experience': 'Стаж {years} сыл',
            'appointment.booked': 'Суруйуу бигэргэннэ',
            'appointment.success': 'Эн суруйууҥ ылылынна',
            'appointment.selectTime': 'Кэми тал',
            
            // Блог
            'blog.title': 'Сонуннар уонна блог',
            'blog.tab.life': 'Олоххо',
            'blog.tab.professional': 'Профессионалларга',
            'blog.sort.newest': 'Саҥалара',
            'blog.sort.popular': 'Элбэхтик көрүллүбүт',
            'blog.loadMore': 'Эбии',
            'blog.close': 'Сап',
            'blog.readMore': 'Ааҕыы',
            'blog.views': 'көрүүлэр',
            'blog.likes': 'лайктар',
            'blog.share': 'Түҥэт',
            'blog.search': 'Статьяларга көрдөө...',
            
            // Статьи блога
            'blog.article1.title': 'Компьютерга хараххын хайдах харыстабыыл?',
            'blog.article1.excerpt': 'Компьютерга күннэтэ үлэлиири харахха буортулаах. Хараххын харыстыыр ньымалар.',
            'blog.article2.title': 'Харах доруобуйатыгар ас-үөл',
            'blog.article2.excerpt': 'Харахха туһалаах астар.',
            'blog.article3.title': 'Харах гимнастиката',
            'blog.article3.excerpt': '5 эрчиллии',
            'blog.article4.title': 'Катаракта саҥа ньымалара',
            'blog.article4.excerpt': 'Катаракта эмтээһинин саҥа ньымалара',
            'blog.article5.title': 'Глаукоманы эмтээһин',
            'blog.article5.excerpt': 'Глаукоманы эмтээһин ньымалара',
            
            // Модерация
            'surgeon.title': 'Пациенттары көрүү',
            'surgeon.filter.all': 'Бары заявкалар',
            'surgeon.filter.pending': 'Кэтэһэллэр',
            'surgeon.filter.approved': 'Бигэргэтиллибит',
            'surgeon.filter.rejected': 'Салыллыбыт',
            'surgeon.checklist': 'Чиэкис-лиис',
            'surgeon.approve': 'Бигэргэт',
            'surgeon.reject': 'Сал',
            'surgeon.view': 'Көр',
            
            // Пациент
            'patient.title': 'Операцияҕа бэлэмнэнии',
            'patient.step1': 'Анализтар ананыылара',
            'patient.step1.date': 'Анаммыта',
            'patient.step2': 'Анализтар туттарыылара',
            'patient.step2.status': 'Туттарыллыахтаахтар:',
            'patient.step3': 'Хирург көрүүтэ',
            'patient.step3.status': 'Анализ түмүктэрин кэтэһии',
            'patient.step4': 'Операция күнэ',
            'patient.step4.status': 'Кэлин ананыа',
            'patient.requiredTests': 'Анаммыт анализтар',
            'patient.nextVisit': 'Аныгыскы кэлэр күн: хаан туттарыы 25.03.2025 09:00',
            'patient.test.completed': 'Толорулунна',
            'patient.test.pending': 'Кэтэһэр',
            
            // Поддержка
            'support.title': 'EyeRoute көмө сулууспата',
            'support.welcome': 'Дорообо! Тугунан көмөлөһүөххүн сөбүй?',
            'support.sent': 'Сурук ытылынна',
            
            // Уведомления
            'notification.success': 'Чэгиэн',
            'notification.error': 'Алҕас',
            'notification.info': 'Информация',
            'notification.sync.complete': 'Синхронизация бүттэ',
            'notification.no.data': 'Синхронизацияҕа дааннай суох',
            'notification.welcome': 'EyeRoute систематика киирбиккинэн',
            'notification.page.unavailable': 'Страница көстүбэт',
            'notification.syncing': 'Синхронизация...'
        },
        
        // ===== АНГЛИЙСКИЙ ЯЗЫК =====
        en: {
            // General
            'app.title': 'EyeRoute',
            'nav.patients': 'Patients',
            'nav.checklist': 'Checklist',
            'nav.media': 'Media Library',
            'nav.appointment': 'Appointment',
            'nav.blog': 'Blog/News',
            'nav.moderation': 'Moderation',
            'nav.status': 'My Status',
            'status.online': 'Working offline',
            'status.online.active': 'Working online',
            
            // Login
            'login.title': 'Login to EyeRoute System',
            'login.role.feldsher': 'District Ophthalmologist',
            'login.role.surgeon': 'Surgeon (Curator)',
            'login.role.patient': 'Patient',
            'login.username': 'Username',
            'login.password': 'Password',
            'login.button': 'Login',
            'login.hint': '* Demo access: click Login',
            
            // Accessibility
            'accessibility.title': 'Accessibility Settings',
            'accessibility.highContrast': 'High Contrast',
            'accessibility.largeText': 'Large Text',
            'accessibility.daltonism': 'Color Blind Mode',
            'accessibility.voiceover': 'Voiceover',
            'accessibility.protanopia': 'Protanopia',
            'accessibility.deuteranopia': 'Deuteranopia',
            'accessibility.tritanopia': 'Tritanopia',
            'accessibility.reset': 'Reset',
            
            // Dashboard
            'dashboard.title': 'My Patients',
            'dashboard.addPatient': 'Add Patient',
            'dashboard.status.red': 'Red - Urgent preparation, immediate intervention required',
            'dashboard.status.yellow': 'Yellow - Planned preparation, waiting for tests',
            'dashboard.status.green': 'Green - Fully ready for surgery',
            'dashboard.filter.all': 'All',
            'dashboard.filter.red': 'Red',
            'dashboard.filter.yellow': 'Yellow',
            'dashboard.filter.green': 'Green',
            'dashboard.offline.waiting': 'Awaiting sync:',
            'dashboard.offline.send': 'Send',
            'dashboard.no.patients': 'No patients',
            'dashboard.patient.added': 'Patient added successfully',
            
            // Checklist
            'checklist.title': 'Surgery Preparation Checklist',
            'checklist.selectPatient': '— Select patient —',
            'checklist.patientData': 'Patient Data',
            'checklist.snils': 'SNILS',
            'checklist.passport': 'Passport',
            'checklist.age': 'Age',
            'checklist.birthDate': 'Birth Date',
            'checklist.policy': 'Insurance Policy',
            'checklist.diagnosis': 'Diagnosis',
            'checklist.requiredTests': 'Required Tests and Studies',
            'checklist.save': 'Save and Send',
            'checklist.print': 'Print',
            'checklist.note': 'After saving, the patient will receive a notification about required tests',
            'checklist.saved': 'Checklist saved and sent to patient',
            'checklist.test.blood': 'Complete Blood Count',
            'checklist.test.biochemistry': 'Biochemistry',
            'checklist.test.coagulogram': 'Coagulogram',
            'checklist.test.ecg': 'ECG',
            'checklist.test.fluorography': 'Fluorography',
            'checklist.test.therapist': 'Therapist Examination',
            'checklist.test.hbs': 'HBsAg, Anti-HCV, RW',
            'checklist.test.biometry': 'Optical Biometry',
            'checklist.test.keratotopography': 'Keratotopography',
            'checklist.test.ultrasound': 'Ultrasound',
            'checklist.required': 'Required',
            
            // IOL Calculator
            'iol.title': 'IOL Calculator',
            'iol.k1': 'K1 (D)',
            'iol.k2': 'K2 (D)',
            'iol.al': 'AL (mm)',
            'iol.aconst': 'A-const',
            'iol.calculate': 'Calculate IOL',
            
            // Uploads
            'uploads.title': 'Upload Studies',
            'uploads.dragDrop': 'Drag & drop files or click to select',
            'uploads.hint': '* Supported formats: JPG, PNG, PDF, DICOM',
            'uploads.completed': 'Files uploaded',
            
            // Appointment
            'appointment.title': 'Book Appointment with Specialist',
            'appointment.allSpecialties': 'All Specialists',
            'appointment.ophthalmologist': 'Ophthalmologist',
            'appointment.surgeon': 'Surgeon',
            'appointment.therapist': 'Therapist',
            'appointment.diagnostician': 'Diagnostician',
            'appointment.today': 'Today',
            'appointment.tomorrow': 'Tomorrow',
            'appointment.thisWeek': 'This Week',
            'appointment.nextWeek': 'Next Week',
            'appointment.bookTitle': 'Book Appointment',
            'appointment.patientInfo': 'Patient Information',
            'appointment.reason.checkup': 'Checkup',
            'appointment.reason.complaint': 'Vision Complaints',
            'appointment.reason.followup': 'Follow-up',
            'appointment.reason.results': 'Test Results',
            'appointment.cancel': 'Cancel',
            'appointment.confirm': 'Confirm Appointment',
            'appointment.available': 'Available',
            'appointment.busy': 'Busy',
            'appointment.soon': 'In 10 minutes',
            'appointment.next': 'Next slot at 14:30',
            'appointment.experience': 'Experience {years} years',
            'appointment.booked': 'Appointment Confirmed',
            'appointment.success': 'You have successfully booked an appointment',
            'appointment.selectTime': 'Please select a time',
            
            // Blog
            'blog.title': 'Blog and News',
            'blog.tab.life': 'For Life',
            'blog.tab.professional': 'Professional',
            'blog.sort.newest': 'Newest First',
            'blog.sort.popular': 'Most Popular',
            'blog.loadMore': 'Load More',
            'blog.close': 'Close',
            'blog.readMore': 'Read More',
            'blog.views': 'views',
            'blog.likes': 'likes',
            'blog.share': 'Share',
            'blog.search': 'Search articles...',
            
            // Blog articles
            'blog.article1.title': 'How to protect your eyes at the computer: 10 rules',
            'blog.article1.excerpt': 'Daily computer work can harm your eyesight. Learn how to protect your eyes.',
            'blog.article2.title': 'Nutrition for eye health: what to eat',
            'blog.article2.excerpt': 'What foods are necessary for maintaining visual acuity.',
            'blog.article3.title': 'Eye exercises: 5 effective exercises',
            'blog.article3.excerpt': 'A simple set of exercises to relieve tension.',
            'blog.article4.title': 'New methods of cataract treatment',
            'blog.article4.excerpt': 'Review of modern methods of surgical treatment of cataracts.',
            'blog.article5.title': 'Modern approaches to glaucoma treatment',
            'blog.article5.excerpt': 'Analysis of the effectiveness of various methods of glaucoma treatment.',
            
            // Moderation
            'surgeon.title': 'Patient Moderation',
            'surgeon.filter.all': 'All Requests',
            'surgeon.filter.pending': 'Pending Review',
            'surgeon.filter.approved': 'Approved',
            'surgeon.filter.rejected': 'Rejected',
            'surgeon.checklist': 'Checklist',
            'surgeon.approve': 'Approve',
            'surgeon.reject': 'Reject',
            'surgeon.view': 'View',
            
            // Patient
            'patient.title': 'Surgery Preparation Status',
            'patient.step1': 'Tests Prescribed',
            'patient.step1.date': 'Prescribed',
            'patient.step2': 'Taking Tests',
            'patient.step2.status': 'Pending:',
            'patient.step3': 'Surgeon Review',
            'patient.step3.status': 'Waiting for test results',
            'patient.step4': 'Surgery Date',
            'patient.step4.status': 'Will be assigned after review',
            'patient.requiredTests': 'Prescribed Tests',
            'patient.nextVisit': 'Next visit: blood test on 03/25/2025 at 09:00',
            'patient.test.completed': 'Completed',
            'patient.test.pending': 'Pending',
            
            // Support
            'support.title': 'EyeRoute Support',
            'support.welcome': 'Hello! How can I help you?',
            'support.sent': 'Message sent',
            
            // Notifications
            'notification.success': 'Success',
            'notification.error': 'Error',
            'notification.info': 'Information',
            'notification.sync.complete': 'Synchronization completed',
            'notification.no.data': 'No data to sync',
            'notification.welcome': 'Welcome to EyeRoute',
            'notification.page.unavailable': 'Page unavailable',
            'notification.syncing': 'Syncing...'
        }
    };
    
    // ========== 4. ФУНКЦИИ ПЕРЕВОДА ==========
    
    /**
     * Функция для получения перевода по ключу
     * @param {string} key - Ключ перевода (например, 'login.title')
     * @param {string} defaultValue - Значение по умолчанию, если перевод не найден
     * @returns {string} - Переведенный текст
     */
    function t(key, defaultValue = '') {
        // Сначала ищем в выбранном языке
        if (translations[currentLang] && translations[currentLang][key]) {
            return translations[currentLang][key];
        }
        // Если нет, пробуем русский как запасной
        if (translations.ru && translations.ru[key]) {
            return translations.ru[key];
        }
        // Возвращаем ключ или значение по умолчанию
        return defaultValue || key;
    }
 
    /**
     * Функция применения переводов ко всем элементам страницы
     * Обновляет все элементы с атрибутом data-i18n
     */
    function applyTranslations() {
        console.log('Применяем переводы для языка:', currentLang);
        
        // Обновляем все элементы с data-i18n
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = t(key);
            
            // Обработка разных типов элементов
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                // Для полей ввода переводим placeholder
                if (element.placeholder) {
                    element.placeholder = translation;
                }
            } else if (element.tagName === 'OPTION') {
                // Для опций select переводим текст
                element.textContent = translation;
            } else {
                // Для обычных элементов сохраняем иконки, если они есть
                const icon = element.querySelector('i');
                if (icon) {
                    // Если есть иконка, оставляем её и добавляем перевод
                    element.innerHTML = icon.outerHTML + ' ' + translation;
                } else {
                    // Если нет иконки, просто меняем текст
                    element.textContent = translation;
                }
            }
        });
 
        // Отдельно обновляем все плейсхолдеры у полей ввода
        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (key) {
                element.placeholder = t(key);
            }
        });
 
        // Обновляем всплывающие подсказки (title)
        document.querySelectorAll('[title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            if (key) {
                element.setAttribute('title', t(key));
            }
        });
 
        // Обновляем статус онлайн/офлайн
        updateOnlineStatus();
        
        console.log('Переводы применены');
    }
    
    /**
     * Смена языка интерфейса
     * @param {string} lang - Код языка ('ru', 'sah', 'en')
     */
    function changeLanguage(lang) {
        console.log('Смена языка на:', lang);
        currentLang = lang;
        
        // Применяем переводы ко всем элементам
        applyTranslations();
        
        // Сохраняем выбранный язык в localStorage для следующего визита
        localStorage.setItem('preferredLanguage', lang);
        
        // Обновляем текст на кнопке выбора языка
        const langCurrent = document.querySelector('.lang-current');
        if (langCurrent) {
            if (lang === 'ru') langCurrent.textContent = 'РУ';
            else if (lang === 'sah') langCurrent.textContent = 'САХ';
            else if (lang === 'en') langCurrent.textContent = 'EN';
        }
        
        // Обновляем индикатор роли (он тоже содержит текст)
        updateRoleInterface();
        
        // Озвучиваем сообщение о смене языка, если включено
        speakText(t('notification.welcome'));
    }
 
    /**
     * Озвучивание текста (если включено в настройках доступности)
     * @param {string} text - Текст для озвучивания
     */
    function speakText(text) {
        // Проверяем, включено ли озвучивание
        const voiceoverToggle = document.getElementById('voiceoverToggle');
        if (!voiceoverToggle || !voiceoverToggle.checked) return;
        
        if (speechSynth) {
            speechSynth.cancel(); // Останавливаем текущее озвучивание
            
            const utterance = new SpeechSynthesisUtterance(text);
            // Устанавливаем язык для озвучивания
            if (currentLang === 'ru') utterance.lang = 'ru-RU';
            else if (currentLang === 'sah') utterance.lang = 'ru-RU'; // Для якутского используем русский
            else if (currentLang === 'en') utterance.lang = 'en-US';
            
            speechSynth.speak(utterance);
        }
    }
 
    /**
     * Получение текущего времени в формате ЧЧ:ММ
     * @returns {string} - Время
     */
    function getCurrentTime() {
        const now = new Date();
        return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    }
 
    /**
     * Сохранение настроек доступности в localStorage
     */
    function saveAccessibilitySettings() {
        const highContrastToggle = document.getElementById('highContrastToggle');
        const largeTextToggle = document.getElementById('largeTextToggle');
        const daltonismToggle = document.getElementById('daltonismToggle');
        const voiceoverToggle = document.getElementById('voiceoverToggle');
        
        const settings = {
            highContrast: highContrastToggle ? highContrastToggle.checked : false,
            largeText: largeTextToggle ? largeTextToggle.checked : false,
            daltonism: daltonismToggle ? daltonismToggle.checked : false,
            voiceover: voiceoverToggle ? voiceoverToggle.checked : false,
            daltonismType: document.body.classList.contains('protanopia') ? 'protanopia' :
                          document.body.classList.contains('deuteranopia') ? 'deuteranopia' :
                          document.body.classList.contains('tritanopia') ? 'tritanopia' : 'none'
        };
        
        localStorage.setItem('accessibilitySettings', JSON.stringify(settings));
    }
 
    /**
     * Загрузка сохраненных настроек доступности из localStorage
     */
    function loadAccessibilitySettings() {
        const settings = JSON.parse(localStorage.getItem('accessibilitySettings'));
        
        // Получаем все элементы переключателей
        const highContrastToggle = document.getElementById('highContrastToggle');
        const largeTextToggle = document.getElementById('largeTextToggle');
        const daltonismToggle = document.getElementById('daltonismToggle');
        const voiceoverToggle = document.getElementById('voiceoverToggle');
        
        if (settings) {
            // Применяем сохраненные настройки к переключателям
            if (highContrastToggle) highContrastToggle.checked = settings.highContrast;
            if (largeTextToggle) largeTextToggle.checked = settings.largeText;
            if (daltonismToggle) daltonismToggle.checked = settings.daltonism;
            if (voiceoverToggle) voiceoverToggle.checked = settings.voiceover;
            
            // Применяем классы к body
            document.body.classList.toggle('high-contrast', settings.highContrast);
            document.body.classList.toggle('large-text', settings.largeText);
            
            // Применяем режим для дальтоников
            if (settings.daltonism && settings.daltonismType) {
                document.body.classList.add(settings.daltonismType);
            }
        }
        
        // Загружаем сохраненный язык
        const savedLang = localStorage.getItem('preferredLanguage');
        if (savedLang && translations[savedLang]) {
            changeLanguage(savedLang);
            
            // Обновляем активный класс у опций языка
            const langOptions = document.querySelectorAll('.lang-option');
            langOptions.forEach(opt => {
                opt.classList.toggle('active', opt.dataset.lang === savedLang);
            });
        }
    }
 
    /**
     * Добавление SVG фильтров для коррекции цветовосприятия при дальтонизме
     * Эти фильтры применяются через CSS filter: url('#filter-name')
     */
    function addColorBlindFilters() {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("style", "position: absolute; width: 0; height: 0;");
        
        const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        
        // Фильтр для протанопии (нечувствительность к красному)
        const filterProtanopia = document.createElementNS("http://www.w3.org/2000/svg", "filter");
        filterProtanopia.setAttribute("id", "protanopia");
        const feProtanopia = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
        feProtanopia.setAttribute("type", "matrix");
        feProtanopia.setAttribute("values", "0.567, 0.433, 0, 0, 0, 0.558, 0.442, 0, 0, 0, 0, 0.242, 0.758, 0, 0, 0, 0, 0, 1, 0");
        filterProtanopia.appendChild(feProtanopia);
        defs.appendChild(filterProtanopia);
        
        // Фильтр для дейтеранопии (нечувствительность к зеленому)
        const filterDeuteranopia = document.createElementNS("http://www.w3.org/2000/svg", "filter");
        filterDeuteranopia.setAttribute("id", "deuteranopia");
        const feDeuteranopia = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
        feDeuteranopia.setAttribute("type", "matrix");
        feDeuteranopia.setAttribute("values", "0.625, 0.375, 0, 0, 0, 0.7, 0.3, 0, 0, 0, 0, 0.3, 0.7, 0, 0, 0, 0, 0, 1, 0");
        filterDeuteranopia.appendChild(feDeuteranopia);
        defs.appendChild(filterDeuteranopia);
        
        // Фильтр для тританопии (нечувствительность к синему)
        const filterTritanopia = document.createElementNS("http://www.w3.org/2000/svg", "filter");
        filterTritanopia.setAttribute("id", "tritanopia");
        const feTritanopia = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
        feTritanopia.setAttribute("type", "matrix");
        feTritanopia.setAttribute("values", "0.95, 0.05, 0, 0, 0, 0, 0.433, 0.567, 0, 0, 0, 0.475, 0.525, 0, 0, 0, 0, 0, 1, 0");
        filterTritanopia.appendChild(feTritanopia);
        defs.appendChild(filterTritanopia);
        
        svg.appendChild(defs);
        document.body.appendChild(svg);
    }
 
    // ========== 5. УПРАВЛЕНИЕ РОЛЯМИ И ДОСТУПОМ ==========
    
    /**
     * Проверка доступности страницы для текущей роли
     * @param {string} page - Название страницы
     * @param {string} role - Роль пользователя
     * @returns {boolean} - Доступна ли страница
     */
    function isPageAccessible(page, role) {
        const restricted = {
            'feldsher': ['surgeon', 'patient-view'],
            'surgeon': ['patient-view'],
            'patient': ['checklist', 'uploads', 'surgeon']
        };
        
        // Если роль есть в списке ограничений и страница есть в списке запрещенных
        if (restricted[role] && restricted[role].includes(page)) {
            return false;
        }
        
        return true;
    }
 
    /**
     * Обновление интерфейса в соответствии с выбранной ролью
     */
    function updateRoleInterface() {
        const roleNames = {
            'feldsher': t('login.role.feldsher'),
            'surgeon': t('login.role.surgeon'),
            'patient': t('login.role.patient')
        };
        
        const roleIndicator = document.getElementById('roleIndicator');
        if (roleIndicator) {
            roleIndicator.innerHTML = `<i class="fas fa-user-md"></i><span>${roleNames[currentRole]}</span>`;
        }
        
        // Показываем/скрываем пункты меню для специфических ролей
        const surgeonMenu = document.getElementById('surgeonMenu');
        const patientMenu = document.getElementById('patientMenu');
        
        if (surgeonMenu) surgeonMenu.style.display = currentRole === 'surgeon' ? 'flex' : 'none';
        if (patientMenu) patientMenu.style.display = currentRole === 'patient' ? 'flex' : 'none';
        
        // Для пациента скрываем некоторые пункты
        if (currentRole === 'patient') {
            const checklist = document.querySelector('[data-page="checklist"]');
            const uploads = document.querySelector('[data-page="uploads"]');
            
            if (checklist) checklist.style.display = 'none';
            if (uploads) uploads.style.display = 'none';
        }
    }
 
    // ========== 6. ЗАГРУЗКА СТРАНИЦ ==========
    
    /**
     * Загрузка страницы по имени
     * @param {string} pageName - Название страницы
     */
    function loadPage(pageName) {
        console.log('Загрузка страницы:', pageName);
        
        const template = document.getElementById(`${pageName}-template`);
        if (template) {
            const clone = document.importNode(template.content, true);
            const content = document.getElementById('content');
            content.innerHTML = '';
            content.appendChild(clone);
            
            // Применяем переводы к новой странице
            applyTranslations();
            
            // Инициализируем функциональность страницы
            initPage(pageName);
        } else {
            console.error('Шаблон не найден:', pageName);
        }
    }
 
    /**
     * Инициализация конкретной страницы
     * @param {string} pageName - Название страницы
     */
    function initPage(pageName) {
        switch(pageName) {
            case 'dashboard':
                initDashboard();
                break;
            case 'checklist':
                initChecklist();
                break;
            case 'uploads':
                initUploads();
                break;
            case 'appointment':
                initAppointment();
                break;
            case 'blog':
                initBlog();
                break;
            case 'surgeon':
                initSurgeon();
                break;
            case 'patient-view':
                initPatientView();
                break;
        }
    }
 
    // ========== 7. ФУНКЦИИ ДЛЯ КАЖДОЙ СТРАНИЦЫ ==========
    
    // ---------- ДАШБОРД (СПИСОК ПАЦИЕНТОВ) ----------
    
    /**
     * Инициализация страницы со списком пациентов
     */
    function initDashboard() {
        console.log('Инициализация дашборда');
        
        const patientsList = document.getElementById('patientsList');
        const addPatientBtn = document.getElementById('addPatientBtn');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const forceSync = document.getElementById('forceSync');
        
        // Загрузка списка пациентов
        loadPatients();
        
        /**
         * Загрузка пациентов с фильтрацией
         * @param {string} filter - Фильтр по статусу ('all', 'red', 'yellow', 'green')
         */
        function loadPatients(filter = 'all') {
            // Фильтруем пациентов по статусу
            const filtered = filter === 'all' ? patients : patients.filter(p => p.status === filter);
            
            if (filtered.length === 0) {
                patientsList.innerHTML = '<p class="no-patients">' + t('dashboard.no.patients') + '</p>';
                return;
            }
            
            // Генерируем HTML для каждого пациента
            patientsList.innerHTML = filtered.map(patient => {
                const statusText = patient.status === 'red' ? t('dashboard.filter.red') : 
                                  patient.status === 'yellow' ? t('dashboard.filter.yellow') : 
                                  t('dashboard.filter.green');
                
                return `
                    <div class="patient-card ${patient.status}" data-id="${patient.id}">
                        <div class="patient-info">
                            <h3>${patient.name}</h3>
                            <p>
                                <i class="fas fa-calendar"></i> ${patient.age} ${t('checklist.age')} • 
                                <i class="fas fa-stethoscope"></i> ${patient.diagnosis} • 
                                <i class="fas fa-clock"></i> ${t('patient.step1.date')}: ${patient.lastVisit}
                            </p>
                        </div>
                        <div class="patient-status">
                            ${statusText}
                        </div>
                    </div>
                `;
            }).join('');
            
            // Добавляем обработчики клика по карточкам пациентов
            document.querySelectorAll('.patient-card').forEach(card => {
                card.addEventListener('click', function() {
                    const patientId = parseInt(this.dataset.id);
                    if (currentRole === 'feldsher') {
                        // Переходим на страницу чек-листа для этого пациента
                        loadPage('checklist');
                        setTimeout(() => {
                            const patientSelect = document.getElementById('patientSelect');
                            if (patientSelect) {
                                patientSelect.value = patientId;
                                loadPatientChecklist(patientId);
                                renderChecklist(patientId);
                            }
                        }, 100);
                    }
                });
            });
        }
        
        // Обработчики фильтров
        filterButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                filterButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                loadPatients(this.dataset.filter);
            });
        });
        
        // Кнопка добавления пациента
        if (addPatientBtn) {
            addPatientBtn.addEventListener('click', function() {
                showAddPatientModal();
            });
        }
        
        // Кнопка принудительной синхронизации
        if (forceSync) {
            forceSync.addEventListener('click', function() {
                syncData();
            });
        }
    }
 
    /**
     * Показ модального окна для добавления нового пациента
     */
    function showAddPatientModal() {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content" style="max-width: 500px;">
                <div class="modal-header">
                    <h2>${t('dashboard.addPatient')}</h2>
                    <button class="modal-close" id="closePatientModal">&times;</button>
                </div>
                <div class="modal-body">
                    <div class="appointment-form">
                        <input type="text" id="newPatientName" placeholder="${t('checklist.patientData')}">
                        <input type="text" id="newPatientSnils" placeholder="${t('checklist.snils')}">
                        <input type="text" id="newPatientPassport" placeholder="${t('checklist.passport')}">
                        <input type="number" id="newPatientAge" placeholder="${t('checklist.age')}">
                        <input type="date" id="newPatientBirthDate">
                        <input type="text" id="newPatientPolicy" placeholder="${t('checklist.policy')}">
                        <input type="text" id="newPatientDiagnosis" placeholder="${t('checklist.diagnosis')}">
                        <select id="newPatientStatus">
                            <option value="red">${t('dashboard.filter.red')}</option>
                            <option value="yellow" selected>${t('dashboard.filter.yellow')}</option>
                            <option value="green">${t('dashboard.filter.green')}</option>
                        </select>
                    </div>
                </div>
                <div class="modal-footer">
                    <button class="btn-secondary" id="cancelPatientBtn">${t('appointment.cancel')}</button>
                    <button class="btn-primary" id="savePatientBtn">${t('dashboard.addPatient')}</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        
        // Обработчики кнопок закрытия
        document.getElementById('closePatientModal').addEventListener('click', () => modal.remove());
        document.getElementById('cancelPatientBtn').addEventListener('click', () => modal.remove());
        
        // Обработчик сохранения нового пациента
        document.getElementById('savePatientBtn').addEventListener('click', function() {
            const name = document.getElementById('newPatientName').value;
            if (!name) {
                alert(t('checklist.patientData'));
                return;
            }
            
            // Создание нового пациента
            const newPatient = {
                id: nextPatientId++,
                name: name,
                age: parseInt(document.getElementById('newPatientAge').value) || 0,
                status: document.getElementById('newPatientStatus').value,
                diagnosis: document.getElementById('newPatientDiagnosis').value || t('checklist.diagnosis'),
                snils: document.getElementById('newPatientSnils').value || '',
                passport: document.getElementById('newPatientPassport').value || '',
                birthDate: document.getElementById('newPatientBirthDate').value || '',
                policy: document.getElementById('newPatientPolicy').value || '',
                lastVisit: new Date().toLocaleDateString('ru-RU'),
                checklist: {
                    'blood': false,
                    'biochemistry': false,
                    'coagulogram': false,
                    'ecg': false,
                    'fluorography': false,
                    'therapist': false,
                    'hbs': false,
                    'biometry': false,
                    'keratotopography': false,
                    'ultrasound': false
                }
            };
            
            patients.push(newPatient);
            modal.remove();
            
            showNotification(t('dashboard.patient.added'), 'success');
            speakText(t('dashboard.patient.added'));
            
            // Перезагрузка списка пациентов
            const activeFilter = document.querySelector('.filter-btn.active')?.dataset.filter || 'all';
            loadPatients(activeFilter);
        });
    }
    
    // ---------- ЧЕК-ЛИСТ С КАЛЬКУЛЯТОРОМ ИОЛ ----------
    
    /**
     * Инициализация страницы чек-листа с калькулятором ИОЛ
     */
    function initChecklist() {
        console.log('Инициализация чек-листа с калькулятором ИОЛ');
        
        const patientSelect = document.getElementById('patientSelect');
        const checklistItems = document.getElementById('checklistItems');
        const saveBtn = document.getElementById('saveChecklist');
        const printBtn = document.getElementById('printChecklist');
        const progressBar = document.getElementById('progressBar');
        
        // Элементы калькулятора ИОЛ
        const iolK1 = document.getElementById('iolK1');
        const iolK2 = document.getElementById('iolK2');
        const iolAxial = document.getElementById('iolAxial');
        const iolAconst = document.getElementById('iolAconst');
        const calculateBtn = document.getElementById('calculateIOL');
        const iolResults = document.getElementById('iolResults');
        
        // Список анализов в чек-листе
        const checklistTests = [
            { id: 'blood', nameKey: 'checklist.test.blood', required: true },
            { id: 'biochemistry', nameKey: 'checklist.test.biochemistry', required: true },
            { id: 'coagulogram', nameKey: 'checklist.test.coagulogram', required: true },
            { id: 'ecg', nameKey: 'checklist.test.ecg', required: true },
            { id: 'fluorography', nameKey: 'checklist.test.fluorography', required: true },
            { id: 'therapist', nameKey: 'checklist.test.therapist', required: true },
            { id: 'hbs', nameKey: 'checklist.test.hbs', required: true },
            { id: 'biometry', nameKey: 'checklist.test.biometry', required: true },
            { id: 'keratotopography', nameKey: 'checklist.test.keratotopography', required: false },
            { id: 'ultrasound', nameKey: 'checklist.test.ultrasound', required: false }
        ];
        
        /**
         * Загрузка списка пациентов в выпадающий список
         */
        function loadPatientSelect() {
            patientSelect.innerHTML = '<option value="">' + t('checklist.selectPatient') + '</option>' +
                patients.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
        }
        
        /**
         * Отрисовка чек-листа для выбранного пациента
         * @param {number} patientId - ID пациента
         */
        function renderChecklist(patientId) {
            const patient = patients.find(p => p.id == patientId);
            if (!patient) return;
            
            checklistItems.innerHTML = checklistTests.map(test => {
                const checked = patient.checklist[test.id] || false;
                const required = test.required ? `<span style="color: #e53e3e;">*</span>` : '';
                return `
                    <div class="checklist-item">
                        <input type="checkbox" id="item_${test.id}" data-id="${test.id}" ${checked ? 'checked' : ''}>
                        <label for="item_${test.id}">${t(test.nameKey)} ${required}</label>
                        <span class="item-date">${checked ? '✅ ' + t('patient.test.completed') : ''}</span>
                    </div>
                `;
            }).join('');
            
            // Добавляем обработчики для чекбоксов
            document.querySelectorAll('.checklist-item input').forEach(cb => {
                cb.addEventListener('change', updateProgress);
            });
            
            updateProgress();
        }
        
        /**
         * Обновление прогресс-бара
         */
        function updateProgress() {
            const total = checklistTests.length;
            const checked = document.querySelectorAll('.checklist-item input:checked').length;
            const percent = total ? (checked / total) * 100 : 0;
            if (progressBar) progressBar.style.width = `${percent}%`;
            if (saveBtn) saveBtn.disabled = checked === 0;
        }
        
        /**
         * Расчет ИОЛ
         */
        function calculateIOL() {
            if (!iolK1 || !iolK2 || !iolAxial) return;
            
            const k1 = parseFloat(iolK1.value);
            const k2 = parseFloat(iolK2.value);
            const al = parseFloat(iolAxial.value);
            const aconst = parseFloat(iolAconst.value) || 118.5;
            
            if (isNaN(k1) || isNaN(k2) || isNaN(al)) {
                showNotification('Пожалуйста, введите все значения', 'error');
                return;
            }
            
            // Средняя кератометрия
            const km = (k1 + k2) / 2;
            
            // Расчет по разным формулам
            const results = [];
            
            // Формула SRK/T
            let powerSRKT;
            if (al <= 24.5) {
                powerSRKT = aconst - 2.5 * al - 0.9 * km;
            } else {
                powerSRKT = aconst - 2.5 * al - 0.9 * km + 0.3 * (al - 24.5);
            }
            results.push({
                formula: t('iol.srkt'),
                power: Math.round(powerSRKT * 100) / 100,
                prediction: '±1.0 D'
            });
            
            // Формула Holladay 1
            const surgeonFactor = 0.56 * (aconst - 118.4);
            let powerHolladay = aconst - 2.5 * al - 0.9 * km + surgeonFactor;
            results.push({
                formula: t('iol.holladay'),
                power: Math.round(powerHolladay * 100) / 100,
                prediction: '±0.75 D'
            });
            
            // Формула Hoffer Q
            let powerHoffer;
            if (al < 22.0) {
                powerHoffer = aconst - 2.5 * al - 0.9 * km - 1.0;
            } else if (al > 26.0) {
                powerHoffer = aconst - 2.5 * al - 0.9 * km + 1.0;
            } else {
                powerHoffer = aconst - 2.5 * al - 0.9 * km;
            }
            results.push({
                formula: t('iol.hoffer'),
                power: Math.round(powerHoffer * 100) / 100,
                prediction: '±0.5 D'
            });
            
            // Формула Haigis
            let powerHaigis = aconst - 2.5 * al - 0.9 * km + (al > 25.0 ? 0.5 : 0);
            results.push({
                formula: t('iol.haigis'),
                power: Math.round(powerHaigis * 100) / 100,
                prediction: '±0.25 D'
            });
            
            // Отображаем результаты
            if (iolResults) {
                iolResults.innerHTML = results.map(r => {
                    const isRecommended = r.formula === t('iol.hoffer') || 
                                         (r.formula === t('iol.srkt') && al > 25.0) ||
                                         (r.formula === t('iol.haigis') && al < 22.0);
                    return `
                        <div class="iol-result-card ${isRecommended ? 'recommended' : ''}">
                            <div class="formula-name">${r.formula}</div>
                            <div class="iol-power">${r.power} D</div>
                            <div class="prediction">${r.prediction}</div>
                        </div>
                    `;
                }).join('');
            }
            
            showNotification('Расчет ИОЛ выполнен', 'success');
        }
        
        // Загружаем пациентов в селект
        loadPatientSelect();
        
        // Обработчик выбора пациента
        patientSelect.addEventListener('change', function() {
            if (this.value) {
                loadPatientChecklist(parseInt(this.value));
                renderChecklist(this.value);
            } else {
                checklistItems.innerHTML = '';
                if (progressBar) progressBar.style.width = '0%';
                if (saveBtn) saveBtn.disabled = true;
            }
        });
        
        // Обработчик расчета ИОЛ
        if (calculateBtn) {
            calculateBtn.addEventListener('click', calculateIOL);
        }
        
        // Автоматический расчет при вводе данных
        [iolK1, iolK2, iolAxial, iolAconst].forEach(input => {
            if (input) {
                input.addEventListener('input', calculateIOL);
            }
        });
        
        // Кнопка сохранения чек-листа
        if (saveBtn) {
            saveBtn.addEventListener('click', function() {
                const patientId = parseInt(patientSelect.value);
                const patient = patients.find(p => p.id === patientId);
                
                if (patient) {
                    // Сохраняем состояние чекбоксов
                    document.querySelectorAll('.checklist-item input').forEach(cb => {
                        const testId = cb.dataset.id;
                        patient.checklist[testId] = cb.checked;
                    });
                    
                    // Обновляем статус пациента на основе выполненных анализов
                    const requiredTests = checklistTests.filter(t => t.required).length;
                    const completedRequired = checklistTests.filter(t => t.required && patient.checklist[t.id]).length;
                    
                    if (completedRequired === requiredTests) {
                        patient.status = 'green';
                    } else if (completedRequired > 0) {
                        patient.status = 'yellow';
                    }
                    
                    // Добавляем в очередь синхронизации
                    syncQueue.push({
                        type: 'checklist',
                        patientId: patientId,
                        timestamp: new Date().toISOString()
                    });
                    
                    updateSyncBadge();
                    
                    showNotification(t('checklist.saved'), 'success');
                    speakText(t('checklist.saved'));
                }
            });
        }
        
        // Кнопка печати
        if (printBtn) {
            printBtn.addEventListener('click', function() {
                window.print();
            });
        }
    }
 
    /**
     * Загрузка данных пациента в форму чек-листа
     * @param {number} patientId - ID пациента
     */
    function loadPatientChecklist(patientId) {
        const patient = patients.find(p => p.id === patientId);
        if (!patient) return;
        
        document.getElementById('patientSnils').value = patient.snils || '';
        document.getElementById('patientPassport').value = patient.passport || '';
        document.getElementById('patientAge').value = patient.age || '';
        document.getElementById('patientBirthDate').value = patient.birthDate || '';
        document.getElementById('patientPolicy').value = patient.policy || '';
        document.getElementById('patientDiagnosis').value = patient.diagnosis || '';
    }
    
    // ---------- ЗАГРУЗКА ФАЙЛОВ ----------
    
    /**
     * Инициализация страницы загрузки файлов
     */
    function initUploads() {
        console.log('Инициализация загрузки файлов');
        
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const uploadList = document.getElementById('uploadList');
        
        if (uploadArea) {
            // Клик по области загрузки
            uploadArea.addEventListener('click', function() {
                if (fileInput) fileInput.click();
            });
            
            // Drag & drop события
            uploadArea.addEventListener('dragover', function(e) {
                e.preventDefault();
                this.style.background = '#f0f5ff';
                this.style.borderColor = '#667eea';
            });
            
            uploadArea.addEventListener('dragleave', function(e) {
                e.preventDefault();
                this.style.background = '#f7fafc';
                this.style.borderColor = '#cbd5e0';
            });
            
            uploadArea.addEventListener('drop', function(e) {
                e.preventDefault();
                this.style.background = '#f7fafc';
                this.style.borderColor = '#cbd5e0';
                
                const files = e.dataTransfer.files;
                handleFiles(files);
            });
        }
        
        // Обработчик выбора файлов через диалог
        if (fileInput) {
            fileInput.addEventListener('change', function() {
                handleFiles(this.files);
            });
        }
        
        /**
         * Обработка загруженных файлов
         * @param {FileList} files - Список файлов
         */
        function handleFiles(files) {
            if (!uploadList) return;
            
            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const item = document.createElement('div');
                item.className = 'upload-item';
                item.style.cssText = 'display: flex; align-items: center; justify-content: space-between; padding: 10px; background: #f7fafc; border-radius: 8px; margin-bottom: 10px;';
                
                const fileSize = (file.size / 1024).toFixed(1);
                const fileIcon = file.type.includes('image') ? 'fa-image' : 
                                file.type.includes('pdf') ? 'fa-file-pdf' : 'fa-file';
                
                item.innerHTML = `
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <i class="fas ${fileIcon}" style="color: #667eea;"></i>
                        <span>${file.name} (${fileSize} KB)</span>
                    </div>
                    <i class="fas fa-check-circle" style="color: #38a169;"></i>
                `;
                
                uploadList.appendChild(item);
                
                // Добавляем в очередь синхронизации
                syncQueue.push({
                    type: 'file',
                    name: file.name,
                    size: file.size,
                    timestamp: new Date().toISOString()
                });
            }
            
            updateSyncBadge();
            showNotification(t('uploads.completed'), 'success');
            speakText(t('uploads.completed'));
        }
    }
    
    // ---------- ЗАПИСЬ НА ПРИЕМ ----------
    
    /**
     * Инициализация страницы записи на прием
     */
    function initAppointment() {
        console.log('Инициализация записи на прием');
        
        const specialistsList = document.getElementById('specialistsList');
        const modal = document.getElementById('appointmentModal');
        const closeModalBtn = document.getElementById('closeModalBtn');
        const cancelBtn = document.getElementById('cancelAppointmentBtn');
        const confirmBtn = document.getElementById('confirmAppointmentBtn');
        const selectedSpecialistInfo = document.getElementById('selectedSpecialistInfo');
        const timeSlots = document.getElementById('timeSlots');
        
        let currentSpecialist = null;
        let selectedTime = null;
        
        // Данные специалистов
        const specialists = [
            { 
                id: 1, 
                name: 'Иванова Елена Петровна', 
                specialty: 'ophthalmologist', 
                specialtyDisplay: t('appointment.ophthalmologist'), 
                experience: 15, 
                rating: 4.8, 
                reviews: 127, 
                availability: 'available', 
                avatar: '👩‍⚕️' 
            },
            { 
                id: 2, 
                name: 'Петров Алексей Сергеевич', 
                specialty: 'surgeon', 
                specialtyDisplay: t('appointment.surgeon'), 
                experience: 22, 
                rating: 4.9, 
                reviews: 234, 
                availability: 'busy', 
                avatar: '👨‍⚕️' 
            },
            { 
                id: 3, 
                name: 'Сидорова Мария Ивановна', 
                specialty: 'ophthalmologist', 
                specialtyDisplay: t('appointment.ophthalmologist'), 
                experience: 8, 
                rating: 4.6, 
                reviews: 89, 
                availability: 'soon', 
                avatar: '👩‍⚕️' 
            },
            { 
                id: 4, 
                name: 'Николаев Дмитрий Николаевич', 
                specialty: 'therapist', 
                specialtyDisplay: t('appointment.therapist'), 
                experience: 12, 
                rating: 4.7, 
                reviews: 156, 
                availability: 'next', 
                avatar: '👨‍⚕️' 
            },
            { 
                id: 5, 
                name: 'Алексеева Анна Владимировна', 
                specialty: 'diagnostician', 
                specialtyDisplay: t('appointment.diagnostician'), 
                experience: 5, 
                rating: 4.5, 
                reviews: 45, 
                availability: 'available', 
                avatar: '👩‍⚕️' 
            }
        ];
        
        /**
         * Загрузка списка специалистов с фильтрацией
         * @param {string} filterSpecialty - Фильтр по специальности
         */
        function loadSpecialists(filterSpecialty = 'all') {
            if (!specialistsList) return;
            
            let filtered = specialists;
            if (filterSpecialty !== 'all') {
                filtered = specialists.filter(s => s.specialty === filterSpecialty);
            }
            
            specialistsList.innerHTML = filtered.map(s => {
                let availabilityText = '';
                let availabilityClass = '';
                
                // Определение текста и класса в зависимости от доступности
                switch(s.availability) {
                    case 'available':
                        availabilityText = t('appointment.available');
                        availabilityClass = 'available';
                        break;
                    case 'busy':
                        availabilityText = t('appointment.busy');
                        availabilityClass = 'busy';
                        break;
                    case 'soon':
                        availabilityText = t('appointment.soon');
                        availabilityClass = 'soon';
                        break;
                    case 'next':
                        availabilityText = t('appointment.next');
                        availabilityClass = 'next';
                        break;
                }
                
                return `
                    <div class="specialist-card" data-id="${s.id}">
                        <div class="specialist-avatar">${s.avatar}</div>
                        <div class="specialist-info">
                            <h3>${s.name}</h3>
                            <div class="specialist-specialty">${s.specialtyDisplay}</div>
                            <div class="specialist-experience">
                                <i class="fas fa-briefcase"></i> 
                                ${t('appointment.experience').replace('{years}', s.experience)}
                            </div>
                        </div>
                        <div class="availability-indicator ${availabilityClass}">
                            <i class="fas ${s.availability === 'available' ? 'fa-check-circle' : 
                                            s.availability === 'busy' ? 'fa-clock' :
                                            s.availability === 'soon' ? 'fa-hourglass-half' : 'fa-calendar-alt'}"></i>
                            ${availabilityText}
                        </div>
                        <div class="specialist-rating">
                            ${'<i class="fas fa-star"></i>'.repeat(Math.floor(s.rating))}
                            ${s.rating % 1 >= 0.5 ? '<i class="fas fa-star-half-alt"></i>' : ''}
                            <span>(${s.reviews})</span>
                        </div>
                        <button class="btn-appointment" data-id="${s.id}">
                            <i class="fas fa-calendar-plus"></i> ${t('appointment.bookTitle')}
                        </button>
                    </div>
                `;
            }).join('');
            
            // Обработчики кнопок записи
            document.querySelectorAll('.btn-appointment').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const id = parseInt(this.dataset.id);
                    const specialist = specialists.find(s => s.id === id);
                    if (specialist) bookAppointment(specialist);
                });
            });
        }
        
        /**
         * Открытие модального окна записи к специалисту
         * @param {Object} specialist - Данные специалиста
         */
        function bookAppointment(specialist) {
            currentSpecialist = specialist;
            selectedTime = null;
            
            if (selectedSpecialistInfo) {
                selectedSpecialistInfo.innerHTML = `
                    <div class="selected-specialist-avatar">${specialist.avatar}</div>
                    <div class="selected-specialist-info">
                        <h4>${specialist.name}</h4>
                        <p>${specialist.specialtyDisplay}</p>
                        <p><i class="fas fa-star" style="color: #f6ad55;"></i> ${specialist.rating} (${specialist.reviews})</p>
                    </div>
                `;
            }
            
            // Генерация слотов времени
            if (timeSlots) {
                const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
                const busySlots = ['12:00', '13:30', '15:00'];
                
                timeSlots.innerHTML = slots.map(time => `
                    <button class="time-slot ${busySlots.includes(time) ? 'disabled' : ''}" data-time="${time}" ${busySlots.includes(time) ? 'disabled' : ''}>
                        ${time}
                    </button>
                `).join('');
                
                // Обработчики выбора времени
                document.querySelectorAll('.time-slot:not(.disabled)').forEach(slot => {
                    slot.addEventListener('click', function() {
                        document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('selected'));
                        this.classList.add('selected');
                        selectedTime = this.dataset.time;
                    });
                });
            }
            
            if (modal) modal.classList.remove('hidden');
        }
        
        /**
         * Закрытие модального окна
         */
        function closeModal() {
            if (modal) modal.classList.add('hidden');
            currentSpecialist = null;
            selectedTime = null;
        }
        
        if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        // Подтверждение записи
        if (confirmBtn) {
            confirmBtn.addEventListener('click', function() {
                if (!selectedTime) {
                    alert(t('appointment.selectTime'));
                    return;
                }
                
                // Показываем сообщение об успешной записи
                const success = document.createElement('div');
                success.className = 'appointment-success';
                success.innerHTML = `
                    <i class="fas fa-check-circle"></i>
                    <h3>${t('appointment.booked')}!</h3>
                    <p>${t('appointment.success')}</p>
                    <p><small>${currentSpecialist.name}, ${selectedTime}</small></p>
                    <button class="btn-primary" onclick="this.parentElement.remove()">OK</button>
                `;
                document.body.appendChild(success);
                
                closeModal();
                
                setTimeout(() => {
                    if (success.parentElement) success.remove();
                }, 3000);
            });
        }
        
        // Закрытие модального окна при клике вне его
        window.addEventListener('click', function(e) {
            if (e.target === modal) closeModal();
        });
        
        // Фильтр по специальности
        const specialtyFilter = document.getElementById('specialtyFilter');
        if (specialtyFilter) {
            specialtyFilter.addEventListener('change', function() {
                loadSpecialists(this.value);
            });
        }
        
        // Загружаем специалистов
        loadSpecialists();
    }
    
    // ---------- БЛОГ С АВАТАРКАМИ ----------
    
    /**
     * Инициализация страницы блога с аватарками
     */
    function initBlog() {
        console.log('Инициализация блога с аватарками');
        
        const blogFeed = document.getElementById('blogFeed');
        const tabBtns = document.querySelectorAll('.tab-btn');
        const loadMoreBtn = document.getElementById('loadMoreBtn');
        const blogSearch = document.getElementById('blogSearch');
        const blogSort = document.getElementById('blogSort');
        const articleModal = document.getElementById('articleModal');
        const articleTitle = document.getElementById('articleTitle');
        const articleContent = document.getElementById('articleContent');
        const closeArticleBtn = document.getElementById('closeArticleBtn');
        const closeArticleFooterBtn = document.getElementById('closeArticleFooterBtn');
        
        let currentTab = 'life';
        let page = 1;
        let searchQuery = '';
        let sortBy = 'newest';
        
        /**
         * Загрузка статей с фильтрацией и пагинацией
         * @param {boolean} reset - Сбросить страницу
         */
        function loadArticles(reset = true) {
            if (reset) {
                page = 1;
                if (blogFeed) blogFeed.innerHTML = '';
            }
            
            // Фильтрация по вкладке
            let filtered = articles.filter(a => a.tab === currentTab);
            
            // Поиск по тексту
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                filtered = filtered.filter(a => 
                    (t(a.titleKey) || '').toLowerCase().includes(query) ||
                    (t(a.excerptKey) || '').toLowerCase().includes(query)
                );
            }
            
            // Сортировка
            filtered.sort((a, b) => {
                if (sortBy === 'newest') {
                    return new Date(b.date) - new Date(a.date);
                } else {
                    return b.views - a.views;
                }
            });
            
            // Пагинация (по 3 статьи)
            const toShow = filtered.slice(0, page * 3);
            
            if (blogFeed) {
                if (reset) blogFeed.innerHTML = '';
                
                toShow.forEach(article => {
                    const author = authors[article.authorId];
                    const date = new Date(article.date).toLocaleDateString('ru-RU', { 
                        day: 'numeric', 
                        month: 'long', 
                        year: 'numeric' 
                    });
                    
                    const card = document.createElement('div');
                    card.className = 'article-card';
                    card.dataset.id = article.id;
                    
                    // Создаем инициалы для аватарки (если нет фото)
                    const initials = author.name.split(' ').map(n => n[0]).join('');
                    
                    card.innerHTML = `
                        <div class="article-image" style="background-image: linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 100%), url('${article.image}')">
                            <span class="article-category ${article.tab}">${t(article.tab === 'life' ? 'blog.tab.life' : 'blog.tab.professional')}</span>
                        </div>
                        <div class="article-content">
                            <div class="article-author">
                                <img src="${author.avatar}" alt="${author.name}" class="author-avatar" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                                <div class="author-avatar" style="display: none; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">${initials}</div>
                                <div class="author-info">
                                    <span class="author-name">${author.name}</span>
                                    <span class="author-date">${date}</span>
                                </div>
                            </div>
                            <h3>${t(article.titleKey)}</h3>
                            <p class="article-excerpt">${t(article.excerptKey)}</p>
                            <div class="article-footer">
                                <div class="article-stats">
                                    <span><i class="fas fa-eye"></i> ${article.views}</span>
                                    <span><i class="fas fa-heart"></i> ${article.likes}</span>
                                    <span><i class="fas fa-comment"></i> ${article.comments}</span>
                                </div>
                                <span class="read-more">${t('blog.readMore')} <i class="fas fa-arrow-right"></i></span>
                            </div>
                        </div>
                    `;
                    
                    card.addEventListener('click', () => openArticle(article));
                    blogFeed.appendChild(card);
                });
            }
            
            // Прячем кнопку "Загрузить еще", если статей больше нет
            if (loadMoreBtn) {
                loadMoreBtn.style.display = toShow.length >= filtered.length ? 'none' : 'inline-block';
            }
        }
        
        /**
         * Открытие статьи в модальном окне с аватаркой автора
         * @param {Object} article - Данные статьи
         */
        function openArticle(article) {
            const author = authors[article.authorId];
            const initials = author.name.split(' ').map(n => n[0]).join('');
            const date = new Date(article.date).toLocaleDateString('ru-RU', { 
                day: 'numeric', 
                month: 'long', 
                year: 'numeric' 
            });
            
            if (articleTitle) articleTitle.textContent = t(article.titleKey);
            
            if (articleContent) {
                articleContent.innerHTML = `
                    <div class="article-content-full">
                        <!-- Блок с автором и аватаркой -->
                        <div class="modal-author">
                            <img src="${author.avatar}" alt="${author.name}" class="modal-author-avatar" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
                            <div class="modal-author-avatar" style="display: none; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">${initials}</div>
                            <div class="modal-author-info">
                                <span class="modal-author-name">${author.name}</span>
                                <span class="modal-author-bio">${author.bio}</span>
                                <div class="modal-author-stats">
                                    <span><i class="fas fa-pen"></i> ${author.articles} статей</span>
                                    <span><i class="fas fa-users"></i> ${author.followers} подписчиков</span>
                                </div>
                            </div>
                        </div>
                        
                        <div class="article-meta-large">
                            <span><i class="fas fa-calendar"></i> ${date}</span>
                            <span><i class="fas fa-eye"></i> ${article.views} ${t('blog.views')}</span>
                            <span><i class="fas fa-heart"></i> ${article.likes}</span>
                            <span><i class="fas fa-comment"></i> ${article.comments} комментариев</span>
                        </div>
                        
                        <div class="article-image-large" style="background-image: url('${article.image}')"></div>
                        
                        <div class="article-text">
                            <p>${t(article.excerptKey)}</p>
                            <p>Полная статья будет доступна после публикации. Здесь будет подробное содержание статьи с медицинскими рекомендациями, исследованиями и практическими советами.</p>
                            
                            <h3>Основные рекомендации:</h3>
                            <ul>
                                <li>Регулярно посещайте офтальмолога (раз в год)</li>
                                <li>Делайте перерывы при работе за компьютером каждые 45 минут</li>
                                <li>Используйте увлажняющие капли при сухости глаз</li>
                                <li>Носите солнцезащитные очки с UV-фильтром</li>
                                <li>Включите в рацион продукты, богатые витамином А и лютеином</li>
                            </ul>
                            
                            <blockquote>
                                "Здоровье глаз зависит от нашего образа жизни на 70%. Правильное питание, режим труда и отдыха, а также своевременная диагностика помогут сохранить зрение на долгие годы."
                            </blockquote>
                        </div>
                        
                        <div class="article-tags">
                            <span class="article-tag">#здоровье</span>
                            <span class="article-tag">#глаза</span>
                            <span class="article-tag">#профилактика</span>
                            <span class="article-tag">#советы</span>
                        </div>
                        
                        <div class="article-actions">
                            <button class="article-action-btn" onclick="event.stopPropagation(); this.classList.toggle('liked')">
                                <i class="fas fa-heart"></i> ${article.likes}
                            </button>
                            <button class="article-action-btn" onclick="event.stopPropagation()">
                                <i class="fas fa-comment"></i> Комментировать
                            </button>
                            <button class="article-action-btn" onclick="event.stopPropagation()">
                                <i class="fas fa-share-alt"></i> ${t('blog.share')}
                            </button>
                            <button class="article-action-btn" onclick="event.stopPropagation()">
                                <i class="fas fa-bookmark"></i> Сохранить
                            </button>
                        </div>
                    </div>
                `;
            }
            
            if (articleModal) articleModal.classList.remove('hidden');
        }
        
        /**
         * Закрытие модального окна статьи
         */
        function closeArticleModal() {
            if (articleModal) articleModal.classList.add('hidden');
        }
        
        // Обработчики вкладок
        if (tabBtns.length) {
            tabBtns.forEach(btn => {
                btn.addEventListener('click', function() {
                    tabBtns.forEach(b => b.classList.remove('active'));
                    this.classList.add('active');
                    currentTab = this.dataset.tab;
                    loadArticles(true);
                });
            });
        }
        
        // Кнопка "Загрузить еще"
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', function() {
                page++;
                loadArticles(false);
            });
        }
        
        // Поиск
        if (blogSearch) {
            blogSearch.addEventListener('input', function() {
                searchQuery = this.value;
                loadArticles(true);
            });
        }
        
        // Сортировка
        if (blogSort) {
            blogSort.addEventListener('change', function() {
                sortBy = this.value;
                loadArticles(true);
            });
        }
        
        if (closeArticleBtn) closeArticleBtn.addEventListener('click', closeArticleModal);
        if (closeArticleFooterBtn) closeArticleFooterBtn.addEventListener('click', closeArticleModal);
        
        window.addEventListener('click', function(e) {
            if (e.target === articleModal) closeArticleModal();
        });
        
        // Загружаем статьи
        loadArticles(true);
    }
    
    // ---------- МОДЕРАЦИЯ (ДЛЯ ХИРУРГА) С ДЕТАЛЬНЫМ ЧЕК-ЛИСТОМ ----------
    
    /**
     * Инициализация страницы модерации с детальным чек-листом
     */
    function initSurgeon() {
        console.log('Инициализация модерации с детальным чек-листом');
        
        const moderationList = document.getElementById('moderationList');
        const statusFilter = document.getElementById('moderationStatus');
        
        if (!moderationList) return;
        
        /**
         * Загрузка списка заявок на модерацию
         * @param {string} status - Фильтр по статусу
         */
        function loadModeration(status = 'all') {
            let filtered = patients;
            
            if (status === 'pending') {
                filtered = patients.filter(p => p.status === 'yellow');
            } else if (status === 'approved') {
                filtered = patients.filter(p => p.status === 'green');
            } else if (status === 'rejected') {
                // Для демо просто показываем пустой результат
                filtered = [];
            }
            
            if (filtered.length === 0) {
                moderationList.innerHTML = '<p class="no-patients">' + t('dashboard.no.patients') + '</p>';
                return;
            }
            
            // Список анализов для отображения в модерации
            const testKeys = [
                { id: 'blood', nameKey: 'checklist.test.blood' },
                { id: 'biochemistry', nameKey: 'checklist.test.biochemistry' },
                { id: 'coagulogram', nameKey: 'checklist.test.coagulogram' },
                { id: 'ecg', nameKey: 'checklist.test.ecg' },
                { id: 'fluorography', nameKey: 'checklist.test.fluorography' },
                { id: 'therapist', nameKey: 'checklist.test.therapist' },
                { id: 'hbs', nameKey: 'checklist.test.hbs' },
                { id: 'biometry', nameKey: 'checklist.test.biometry' },
                { id: 'keratotopography', nameKey: 'checklist.test.keratotopography' },
                { id: 'ultrasound', nameKey: 'checklist.test.ultrasound' }
            ];
            
            moderationList.innerHTML = filtered.map(patient => {
                const totalTests = Object.keys(patient.checklist).length;
                const completedTests = Object.values(patient.checklist).filter(v => v).length;
                const percent = Math.round((completedTests / totalTests) * 100);
                
                let statusClass = 'pending';
                let statusText = t('surgeon.filter.pending');
                
                if (patient.status === 'green') {
                    statusClass = 'approved';
                    statusText = t('surgeon.filter.approved');
                }
                
                // Генерация списка анализов для этого пациента
                const testsHtml = testKeys.map(test => {
                    const isCompleted = patient.checklist[test.id] || false;
                    return `
                        <div class="moderation-test-item ${isCompleted ? 'completed' : 'pending'}">
                            <i class="fas ${isCompleted ? 'fa-check-circle' : 'fa-hourglass-half'}"></i>
                            <span>${t(test.nameKey)}</span>
                        </div>
                    `;
                }).join('');
                
                return `
                    <div class="moderation-card" data-id="${patient.id}">
                        <div class="moderation-header">
                            <h3>${patient.name}</h3>
                            <span class="moderation-status ${statusClass}">${statusText}</span>
                        </div>
                        <div class="moderation-details">
                            <div class="moderation-detail-item">
                                <span class="label">${t('checklist.snils')}</span>
                                <span class="value">${patient.snils || t('checklist.snils')}</span>
                            </div>
                            <div class="moderation-detail-item">
                                <span class="label">${t('checklist.diagnosis')}</span>
                                <span class="value">${patient.diagnosis}</span>
                            </div>
                            <div class="moderation-detail-item">
                                <span class="label">${t('patient.step1.date')}</span>
                                <span class="value">${patient.lastVisit}</span>
                            </div>
                        </div>
                        
                        <div class="moderation-progress">
                            <div class="progress-label">
                                <span>${t('surgeon.checklist')}</span>
                                <span>${completedTests}/${totalTests} (${percent}%)</span>
                            </div>
                            <div class="checklist-progress" style="height: 8px; background: #e2e8f0; border-radius: 4px;">
                                <div class="progress-bar" style="width: ${percent}%; height: 100%; background: #667eea; border-radius: 4px;"></div>
                            </div>
                        </div>
                        
                        <!-- Детальный чек-лист анализов -->
                        <div class="moderation-tests">
                            <h4>📋 Выполненные/ожидаемые анализы:</h4>
                            <div class="moderation-tests-grid">
                                ${testsHtml}
                            </div>
                        </div>
                        
                        <div class="moderation-actions">
                            <button class="btn-secondary view-btn" data-id="${patient.id}">${t('surgeon.view')}</button>
                            ${patient.status !== 'green' ? `
                                <button class="btn-primary approve-btn" data-id="${patient.id}">${t('surgeon.approve')}</button>
                                <button class="btn-secondary reject-btn" data-id="${patient.id}">${t('surgeon.reject')}</button>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('');
            
            // Обработчики кнопок
            document.querySelectorAll('.view-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const id = parseInt(this.dataset.id);
                    const patient = patients.find(p => p.id === id);
                    if (patient) {
                        alert(`${t('checklist.patientData')}: ${patient.name}\n${t('checklist.diagnosis')}: ${patient.diagnosis}\n${t('surgeon.checklist')}: ${Object.values(patient.checklist).filter(v => v).length}/${Object.keys(patient.checklist).length}`);
                    }
                });
            });
            
            document.querySelectorAll('.approve-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const id = parseInt(this.dataset.id);
                    const patient = patients.find(p => p.id === id);
                    if (patient) {
                        patient.status = 'green';
                        loadModeration(statusFilter?.value || 'all');
                        showNotification(t('surgeon.approve'), 'success');
                    }
                });
            });
            
            document.querySelectorAll('.reject-btn').forEach(btn => {
                btn.addEventListener('click', function() {
                    const id = parseInt(this.dataset.id);
                    const patient = patients.find(p => p.id === id);
                    if (patient) {
                        patient.status = 'yellow';
                        loadModeration(statusFilter?.value || 'all');
                        showNotification(t('surgeon.reject'), 'info');
                    }
                });
            });
        }
        
        if (statusFilter) {
            statusFilter.addEventListener('change', function() {
                loadModeration(this.value);
            });
        }
        
        loadModeration();
    }
    
    // ---------- ПРОСМОТР СТАТУСА ПАЦИЕНТА ----------
    
    /**
     * Инициализация страницы просмотра статуса пациента
     */
    function initPatientView() {
        console.log('Инициализация страницы пациента');
        
        const testsList = document.getElementById('testsList');
        
        // Для демо показываем первого пациента
        const patient = patients[0];
        if (!patient) return;
        
        // Обновляем статус шагов
        const totalTests = Object.keys(patient.checklist).length;
        const completedTests = Object.values(patient.checklist).filter(v => v).length;
        
        const step2 = document.getElementById('step2');
        if (step2) {
            const statusText = step2.querySelector('p');
            if (statusText) {
                statusText.innerHTML = `${t('patient.step2.status')} ${completedTests}/${totalTests}`;
            }
        }
        
        // Если все анализы выполнены, активируем следующий шаг
        if (completedTests === totalTests) {
            const step3 = document.getElementById('step3');
            if (step3) {
                step3.className = 'step active';
                const statusText = step3.querySelector('p');
                if (statusText) {
                    statusText.innerHTML = t('patient.step3.status');
                }
            }
        }
        
        // Список анализов
        if (testsList) {
            const tests = [
                { name: t('checklist.test.blood'), key: 'blood' },
                { name: t('checklist.test.biochemistry'), key: 'biochemistry' },
                { name: t('checklist.test.coagulogram'), key: 'coagulogram' },
                { name: t('checklist.test.ecg'), key: 'ecg' },
                { name: t('checklist.test.fluorography'), key: 'fluorography' },
                { name: t('checklist.test.therapist'), key: 'therapist' },
                { name: t('checklist.test.hbs'), key: 'hbs' },
                { name: t('checklist.test.biometry'), key: 'biometry' }
            ];
            
            testsList.innerHTML = tests.map(test => {
                const completed = patient.checklist[test.key] || false;
                return `
                    <div class="test-item ${completed ? 'completed' : ''}">
                        <div class="test-name">
                            <i class="fas ${completed ? 'fa-check-circle' : 'fa-circle'}"></i>
                            <span>${test.name}</span>
                        </div>
                        <div class="test-status">
                            ${completed ? t('patient.test.completed') : t('patient.test.pending')}
                        </div>
                    </div>
                `;
            }).join('');
        }
    }
 
    // ========== 8. СИНХРОНИЗАЦИЯ ==========
    
    /**
     * Обновление статуса онлайн/офлайн
     */
    function updateOnlineStatus() {
        isOnline = navigator.onLine;
        const offlineStatus = document.getElementById('offlineStatus');
        
        if (offlineStatus) {
            if (isOnline) {
                offlineStatus.innerHTML = '<i class="fas fa-wifi"></i><span>' + t('status.online.active') + '</span>';
                offlineStatus.style.color = '#38a169';
            } else {
                offlineStatus.innerHTML = '<i class="fas fa-wifi-slash"></i><span>' + t('status.online') + '</span>';
                offlineStatus.style.color = '#e53e3e';
            }
        }
    }
 
    /**
     * Обновление бейджа синхронизации
     */
    function updateSyncBadge() {
        const syncBadge = document.getElementById('syncBadge');
        
        if (syncBadge) {
            if (syncQueue.length > 0) {
                syncBadge.textContent = syncQueue.length;
                syncBadge.classList.remove('hidden');
                
                const offlineQueue = document.getElementById('offlineQueue');
                const queueCount = document.getElementById('queueCount');
                if (offlineQueue && queueCount) {
                    offlineQueue.classList.remove('hidden');
                    queueCount.textContent = syncQueue.length;
                }
            } else {
                syncBadge.classList.add('hidden');
                
                const offlineQueue = document.getElementById('offlineQueue');
                if (offlineQueue) {
                    offlineQueue.classList.add('hidden');
                }
            }
        }
    }
 
    /**
     * Синхронизация данных с сервером
     */
    function syncData() {
        if (!isOnline) {
            showNotification(t('status.online'), 'error');
            return;
        }
        
        showNotification(t('notification.syncing'), 'info');
        
        // Имитация синхронизации
        setTimeout(() => {
            syncQueue = [];
            updateSyncBadge();
            showNotification(t('notification.sync.complete'), 'success');
            speakText(t('notification.sync.complete'));
        }, 2000);
    }
 
    // ========== 9. УВЕДОМЛЕНИЯ ==========
    
    /**
     * Показ всплывающего уведомления
     * @param {string} message - Текст уведомления
     * @param {string} type - Тип уведомления (success, error, info)
     */
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            border-radius: 8px;
            background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : '#4299e1'};
            color: white;
            font-weight: 500;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            z-index: 9999;
            animation: slideInRight 0.3s ease;
        `;
        notification.textContent = message;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => {
                if (notification.parentElement) notification.remove();
            }, 300);
        }, 3000);
    }
 
    // ========== 10. ИНИЦИАЛИЗАЦИЯ ПРИЛОЖЕНИЯ ==========
    
    function initApp() {
        console.log('Инициализация EyeRoute приложения');
        
        // === НАСТРОЙКА ЯЗЫКОВОГО МЕНЮ ===
        if (langBtn) {
            langBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                langDropdown.classList.toggle('hidden');
                if (accessibilityDropdown) accessibilityDropdown.classList.add('hidden');
            });
        }
        
        // Обработчики выбора языка
        langOptions.forEach(option => {
            option.addEventListener('click', function() {
                const lang = this.dataset.lang;
                changeLanguage(lang);
                langDropdown.classList.add('hidden');
                
                // Обновляем активный класс
                langOptions.forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                
                // Обновляем текст на кнопке
                if (langCurrent) {
                    langCurrent.textContent = lang === 'ru' ? 'РУ' : lang === 'sah' ? 'САХ' : 'EN';
                }
            });
        });
        
        // === НАСТРОЙКА МЕНЮ ДОСТУПНОСТИ ===
        if (visionBtn) {
            visionBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                accessibilityDropdown.classList.toggle('hidden');
                if (langDropdown) langDropdown.classList.add('hidden');
            });
        }
        
        // Закрытие выпадающих меню при клике вне их
        document.addEventListener('click', function(e) {
            if (langDropdown && !langDropdown.contains(e.target) && !langBtn.contains(e.target)) {
                langDropdown.classList.add('hidden');
            }
            if (accessibilityDropdown && !accessibilityDropdown.contains(e.target) && !visionBtn.contains(e.target)) {
                accessibilityDropdown.classList.add('hidden');
            }
            if (supportWindow && !supportWindow.contains(e.target) && !supportBtn.contains(e.target) && !supportWindow.classList.contains('hidden')) {
                supportWindow.classList.add('hidden');
            }
        });
        
        // === НАСТРОЙКИ ДОСТУПНОСТИ ===
        
        // Высокий контраст
        if (highContrastToggle) {
            highContrastToggle.addEventListener('change', function() {
                document.body.classList.toggle('high-contrast', this.checked);
                saveAccessibilitySettings();
            });
        }
        
        // Крупный текст
        if (largeTextToggle) {
            largeTextToggle.addEventListener('change', function() {
                document.body.classList.toggle('large-text', this.checked);
                saveAccessibilitySettings();
            });
        }
        
        // Режим для дальтоников
        if (daltonismToggle) {
            daltonismToggle.addEventListener('change', function() {
                if (this.checked) {
                    document.body.classList.add('protanopia');
                    document.body.classList.remove('deuteranopia', 'tritanopia');
                } else {
                    document.body.classList.remove('protanopia', 'deuteranopia', 'tritanopia');
                }
                saveAccessibilitySettings();
            });
        }
        
        // Озвучивание
        if (voiceoverToggle) {
            voiceoverToggle.addEventListener('change', function() {
                saveAccessibilitySettings();
            });
        }
        
        // Пресеты для дальтоников
        if (protanopiaPreset) {
            protanopiaPreset.addEventListener('click', function() {
                document.body.classList.add('protanopia');
                document.body.classList.remove('deuteranopia', 'tritanopia');
                if (daltonismToggle) daltonismToggle.checked = true;
                saveAccessibilitySettings();
            });
        }
        
        if (deuteranopiaPreset) {
            deuteranopiaPreset.addEventListener('click', function() {
                document.body.classList.add('deuteranopia');
                document.body.classList.remove('protanopia', 'tritanopia');
                if (daltonismToggle) daltonismToggle.checked = true;
                saveAccessibilitySettings();
            });
        }
        
        if (tritanopiaPreset) {
            tritanopiaPreset.addEventListener('click', function() {
                document.body.classList.add('tritanopia');
                document.body.classList.remove('protanopia', 'deuteranopia');
                if (daltonismToggle) daltonismToggle.checked = true;
                saveAccessibilitySettings();
            });
        }
        
        // Сброс настроек доступности
        if (resetAccessibility) {
            resetAccessibility.addEventListener('click', function() {
                document.body.classList.remove('high-contrast', 'large-text', 'protanopia', 'deuteranopia', 'tritanopia');
                
                if (highContrastToggle) highContrastToggle.checked = false;
                if (largeTextToggle) largeTextToggle.checked = false;
                if (daltonismToggle) daltonismToggle.checked = false;
                if (voiceoverToggle) voiceoverToggle.checked = false;
                
                saveAccessibilitySettings();
            });
        }
        
        // Загружаем сохраненные настройки
        loadAccessibilitySettings();
        
        // === ОБРАБОТЧИКИ РОЛЕЙ ===
        roleButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                roleButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentRole = this.dataset.role;
            });
        });
        
        // === ВХОД В СИСТЕМУ ===
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            authScreen.classList.add('hidden');
            mainApp.classList.remove('hidden');
            
            updateRoleInterface();
            loadPage('dashboard');
            
            showNotification(t('notification.welcome'), 'success');
            speakText(t('notification.welcome'));
        });
        
        // === ВЫХОД ИЗ СИСТЕМЫ ===
        logoutBtn.addEventListener('click', function() {
            mainApp.classList.add('hidden');
            authScreen.classList.remove('hidden');
        });
        
        // === НАВИГАЦИЯ ПО МЕНЮ ===
        navItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                const page = this.dataset.page;
                
                // Проверка доступа к странице
                if (!isPageAccessible(page, currentRole)) {
                    showNotification(t('notification.page.unavailable'), 'error');
                    return;
                }
                
                navItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');
                loadPage(page);
            });
        });
        
        // === СИНХРОНИЗАЦИЯ ===
        syncBtn.addEventListener('click', function() {
            if (syncQueue.length > 0) {
                syncData();
            } else {
                showNotification(t('notification.no.data'), 'info');
            }
        });
        
        // === ОНЛАЙН/ОФЛАЙН СТАТУС ===
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        updateOnlineStatus();
        
        // === ВИДЖЕТ ПОДДЕРЖКИ ===
        if (supportBtn) {
            supportBtn.addEventListener('click', function() {
                supportWindow.classList.toggle('hidden');
            });
        }
        
        if (closeSupportBtn) {
            closeSupportBtn.addEventListener('click', function() {
                supportWindow.classList.add('hidden');
            });
        }
        
        // Отправка сообщения в поддержку
        if (sendSupportMsg) {
            sendSupportMsg.addEventListener('click', sendSupportMessage);
        }
        
        if (supportInput) {
            supportInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    sendSupportMessage();
                }
            });
        }
        
        /**
         * Функция отправки сообщения в чат поддержки
         */
        function sendSupportMessage() {
            const message = supportInput.value.trim();
            if (message) {
                // Добавляем сообщение пользователя
                const userMsg = document.createElement('div');
                userMsg.className = 'message user';
                userMsg.innerHTML = `
                    <div class="message-text">${message}</div>
                    <div class="message-time">${getCurrentTime()}</div>
                `;
                supportMessages.appendChild(userMsg);
                
                supportInput.value = '';
                supportMessages.scrollTop = supportMessages.scrollHeight;
                
                // Имитация ответа от поддержки через 1 секунду
                setTimeout(() => {
                    const supportReply = document.createElement('div');
                    supportReply.className = 'message support';
                    supportReply.innerHTML = `
                        <div class="message-text">${t('support.welcome')}</div>
                        <div class="message-time">${getCurrentTime()}</div>
                    `;
                    supportMessages.appendChild(supportReply);
                    supportMessages.scrollTop = supportMessages.scrollHeight;
                }, 1000);
            }
        }
        
        // Добавляем SVG фильтры для дальтоников
        addColorBlindFilters();
        
        // Применяем кастомные стили для всех select элементов (фикс стрелок)
        fixSelectStyles();
        
        console.log('Приложение полностью инициализировано');
    }
    
    /**
     * Функция для применения кастомных стилей ко всем select элементам
     * Это исправляет проблему с квадратными стрелками
     */
    function fixSelectStyles() {
        // Добавляем класс ко всем select элементам, если его нет
        document.querySelectorAll('select:not(.filter-select)').forEach(select => {
            // Если это не модальное окно с определенными стилями
            if (!select.closest('.modal')) {
                select.classList.add('filter-select');
            }
        });
        
        // Для select в модальных окнах тоже применяем стили
        document.querySelectorAll('.modal select').forEach(select => {
            select.classList.add('filter-select');
        });
    }
 
    // ========== ЗАПУСК ПРИЛОЖЕНИЯ ==========
    initApp();
});