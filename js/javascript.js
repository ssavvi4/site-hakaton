document.addEventListener('DOMContentLoaded', function() {
    // Элементы DOM
    const authScreen = document.getElementById('authScreen');
    const mainApp = document.getElementById('mainApp');
    const loginForm = document.getElementById('loginForm');
    const roleButtons = document.querySelectorAll('.role-btn');
    const roleIndicator = document.getElementById('roleIndicator');
    const logoutBtn = document.getElementById('logoutBtn');
    const syncBtn = document.getElementById('syncBtn');
    const syncBadge = document.getElementById('syncBadge');
    const offlineStatus = document.getElementById('offlineStatus');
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
    
    // Текущие настройки
    let currentRole = 'feldsher';
    let isOnline = navigator.onLine;
    let syncQueue = [];
    let currentLang = 'ru';
    let speechSynth = window.speechSynthesis;
    
    // Хранилище данных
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
    
    let nextPatientId = 4;
    
    // Полный словарь переводов
    const translations = {
        ru: {
            // Общие
            'app.title': 'Окулус-Фельдшер',
            'nav.patients': 'Пациенты',
            'nav.checklist': 'Чек-лист',
            'nav.iol': 'Калькулятор ИОЛ',
            'nav.media': 'Медиатека',
            'nav.appointment': 'Запись на прием',
            'nav.blog': 'Блог/Новости',
            'nav.moderation': 'Модерация',
            'nav.status': 'Мой статус',
            'status.online': 'Работа офлайн',
            'status.online.active': 'Работа онлайн',
            
            // Авторизация
            'login.title': 'Вход в систему подготовки',
            'login.role.feldsher': 'Районный офтальмолог',
            'login.role.surgeon': 'Хирург (куратор)',
            'login.role.patient': 'Пациент',
            'login.username': 'Логин',
            'login.password': 'Пароль',
            'login.button': 'Войти',
            'login.hint': '* Демо-доступ: нажмите Войти',
            
            // Доступность
            'accessibility.title': 'Настройки доступности',
            'accessibility.highContrast': 'Высокий контраст',
            'accessibility.largeText': 'Крупный текст',
            'accessibility.daltonism': 'Режим для дальтоников',
            'accessibility.voiceover': 'Озвучивание',
            'accessibility.protanopia': 'Протанопия',
            'accessibility.deuteranopia': 'Дейтеранопия',
            'accessibility.tritanopia': 'Тританопия',
            'accessibility.reset': 'Сброс',
            
            // Дашборд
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
            'dashboard.patient.add.error': 'Ошибка при добавлении пациента',
            
            // Чек-лист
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
            'iol.eyeParams': 'Параметры глаза',
            'iol.axial': 'Осевая длина (мм)',
            'iol.target': 'Целевая рефракция (D)',
            'iol.formula': 'Формула расчета',
            'iol.calculate': 'Рассчитать',
            'iol.results': 'Результаты расчета',
            'iol.info': 'Рекомендуемая ИОЛ выделена зеленым цветом',
            'iol.power': 'Сила ИОЛ',
            'iol.prediction': 'Прогноз рефракции',
            'iol.recommended': 'Рекомендуемая',
            
            // Загрузки
            'uploads.title': 'Загрузка исследований',
            'uploads.dragDrop': 'Перетащите файлы или нажмите для выбора',
            'uploads.hint': '* Поддерживаются форматы: JPG, PNG, PDF, DICOM',
            'uploads.completed': 'Файлы загружены',
            'uploads.error': 'Ошибка загрузки',
            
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
            'appointment.details': 'Детали записи отправлены на ваш телефон',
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
            'blog.comments': 'комментариев',
            'blog.share': 'Поделиться',
            'blog.save': 'Сохранить',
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
            
            // Хирург
            'surgeon.title': 'Модерация пациентов',
            'surgeon.filter.all': 'Все заявки',
            'surgeon.filter.pending': 'Ожидают проверки',
            'surgeon.filter.approved': 'Одобренные',
            'surgeon.filter.rejected': 'Отклоненные',
            'surgeon.checklist': 'Чек-лист',
            'surgeon.approve': 'Одобрить',
            'surgeon.reject': 'Отклонить',
            'surgeon.view': 'Просмотреть',
            
            // Пациент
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
            'support.title': 'Служба поддержки',
            'support.welcome': 'Здравствуйте! Чем я могу вам помочь?',
            'support.sent': 'Сообщение отправлено',
            
            // Уведомления
            'notification.success': 'Успешно',
            'notification.error': 'Ошибка',
            'notification.info': 'Информация',
            'notification.sync.complete': 'Синхронизация завершена',
            'notification.no.data': 'Нет данных для синхронизации',
            'notification.welcome': 'Добро пожаловать в систему',
            'notification.page.unavailable': 'Страница недоступна',
            'notification.syncing': 'Синхронизация...'
        },
        sah: {
            // Саха тыла (якутский)
            'app.title': 'Окулус-Фельдшер',
            'nav.patients': 'Дьаһалталар',
            'nav.checklist': 'Чиэкис-лиис',
            'nav.iol': 'ИОЛ ааҕыы',
            'nav.media': 'Медиатека',
            'nav.appointment': 'Көрүнэргэ суруйуу',
            'nav.blog': 'Сонуннар/Блог',
            'nav.moderation': 'Модерация',
            'nav.status': 'Миэн статуспар',
            'status.online': 'Офлайн үлэ',
            'status.online.active': 'Онлайн үлэ',
            
            // Авторизация
            'login.title': 'Бэлэмнэнии систематыгар киирии',
            'login.role.feldsher': 'Оройуон офтальмолога',
            'login.role.surgeon': 'Хирург (куратор)',
            'login.role.patient': 'Дьаһалта',
            'login.username': 'Логин',
            'login.password': 'Аһарык тыл',
            'login.button': 'Киир',
            'login.hint': '* Демо-доступ: Киир диэн баттаа',
            
            // Доступность
            'accessibility.title': 'Тутулуга суох буолуу настройкалара',
            'accessibility.highContrast': 'Үрдүк контраст',
            'accessibility.largeText': 'Улахан тиэкис',
            'accessibility.daltonism': 'Дальтониктарга режим',
            'accessibility.voiceover': 'Куолаһынан ааҕыы',
            'accessibility.protanopia': 'Протанопия',
            'accessibility.deuteranopia': 'Дейтеранопия',
            'accessibility.tritanopia': 'Тританопия',
            'accessibility.reset': 'Сброс',
            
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
            'dashboard.offline.waiting': 'Ыытыыны кэтэһэллэр:',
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
            'checklist.print': 'Быһа таһаар',
            'checklist.note': 'Бигэргэттэххинэ пациентка биллэрии барар',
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
            'checklist.test.ultrasound': 'Харах УЗИ',
            
            // Калькулятор ИОЛ
            'iol.title': 'ИОЛ ааҕар көмө',
            'iol.eyeParams': 'Харах параметрдара',
            'iol.axial': 'Устата (мм)',
            'iol.target': 'Сыаллаах рефракция (D)',
            'iol.formula': 'Ааҕар формула',
            'iol.calculate': 'Аах',
            'iol.results': 'Түмүктэр',
            'iol.info': 'Сүбэлэнэр ИОЛ от күөҕүнэн бэлиэтэммит',
            'iol.recommended': 'Сүбэлэнэр',
            
            // Загрузки
            'uploads.title': 'Чинчийиилэри таһаарыы',
            'uploads.dragDrop': 'Биллиилэри көһүр эбэтэр талыыга баттаа',
            'uploads.hint': '* Форматтар: JPG, PNG, PDF, DICOM',
            'uploads.completed': 'Файллар таһаарылыннылар',
            
            // Запись на прием
            'appointment.title': 'Специалиска көрүнэргэ суруйуу',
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
            'appointment.cancel': 'Салҕаама',
            'appointment.confirm': 'Бигэргэт',
            'appointment.available': 'Босхо',
            'appointment.busy': 'Дьарыктаах',
            'appointment.soon': '10 мүнүүтэннэн',
            'appointment.next': 'Аныгыскы кэм 14:30',
            'appointment.experience': 'Стажа {years} сыл',
            'appointment.booked': 'Суруйуу бигэргэннэ',
            'appointment.success': 'Эн көрүнэргэ суруйдун',
            'appointment.selectTime': 'Кэми тал',
            
            // Блог
            'blog.title': 'Сонуннар уонна блог',
            'blog.tab.life': 'Олоххо',
            'blog.tab.professional': 'Профсообщество',
            'blog.sort.newest': 'Саҥалара',
            'blog.sort.popular': 'Элбэхтик көрүллүбүт',
            'blog.loadMore': 'Эбии таһаа',
            'blog.close': 'Сап',
            'blog.readMore': 'Ааҕыы',
            'blog.views': 'көрүү',
            'blog.likes': 'лайк',
            'blog.share': 'Түҥэт',
            'blog.search': 'Ыстатыйа көрдөө...',
            
            'blog.article1.title': 'Компьютерга хараххытын хайдах харыстыахха',
                        'blog.article1.excerpt': 'Компьютерга үлэлии олордоххуна хараххыт кыһыйар. Хараххытын хайдах харыстыаххытын үөрэтиҥ.',
            'blog.article2.title': 'Харахха туһалаах ас: тугу сиэххэ наада',
            'blog.article2.excerpt': 'Харах сытыытын тутарга уонна ыарыыларын эмтииргэ туһалаах астар.',
            'blog.article3.title': 'Харах гимнастиката: 5 эрчиллии',
            'blog.article3.excerpt': 'Дьиҥнээх эрчиллии комплекса, күүһү бөҕөргөтөргө көмөлөһөр.',
            'blog.article4.title': 'Катарактаны эмтиир саҥа ньымалар',
            'blog.article4.excerpt': 'Катарактаны эмтиир саҥа хирургическай ньымалар.',
            'blog.article5.title': 'Глаукоманы эмтиир саҥа көрүҥнэр',
            'blog.article5.excerpt': 'Глаукоманы эмтиир араас ньымалар тустарынан.',
            
            // Хирург
            'surgeon.title': 'Дьаһалталары модерациялааһын',
            'surgeon.filter.all': 'Бары заявкалар',
            'surgeon.filter.pending': 'Бэрэбиэркэни кэтэһэллэр',
            'surgeon.filter.approved': 'Бигэргэтиллибит',
            'surgeon.filter.rejected': 'Аккаастаммыт',
            'surgeon.checklist': 'Чиэкис-лиис',
            'surgeon.approve': 'Бигэргэт',
            'surgeon.reject': 'Аккаастаа',
            'surgeon.view': 'Көр',
            
            // Пациент
            'patient.title': 'Операцияҕа бэлэмнэнии статуһа',
            'patient.step1': 'Анализтары анааһын',
            'patient.step1.date': 'Анаммыт',
            'patient.step2': 'Анализтары биэрии',
            'patient.step2.status': 'Биэриэхтээх:',
            'patient.step3': 'Хирург бэрэбиэркэтэ',
            'patient.step3.status': 'Анализ түмүктэрин кэтэһэр',
            'patient.step4': 'Операция күнүн анааһын',
            'patient.step4.status': 'Бэрэбиэркэ кэнниттэн ананыа',
            'patient.requiredTests': 'Анаммыт анализтар',
            'patient.nextVisit': 'Аныгыска сырыы: хаан биэрии 25.03.2025 09:00',
            'patient.test.completed': 'Толорулунна',
            'patient.test.pending': 'Кэтэһиллэр',
            
            // Поддержка
            'support.title': 'Көмө сулууспата',
            'support.welcome': 'Дорообо! Тугунан көмөлөһүөххүн сөбүй?',
            'support.sent': 'Сурук ыытылынна',
            
            // Уведомления
            'notification.success': 'Силэстиилээх',
            'notification.error': 'Алҕас',
            'notification.info': 'Информация',
            'notification.sync.complete': 'Синхронизация бүттэ',
            'notification.no.data': 'Синхронизацияҕа дааннай суох',
                        'notification.welcome': 'Системаҕа киирииҕит иһин махтал',
            'notification.page.unavailable': 'Страница көстүбэт',
            'notification.syncing': 'Синхронизация барар...'
        },
        en: {
            // English
            'app.title': 'Oculus-Feldsher',
            'nav.patients': 'Patients',
            'nav.checklist': 'Checklist',
            'nav.iol': 'IOL Calculator',
            'nav.media': 'Media Library',
            'nav.appointment': 'Appointment',
            'nav.blog': 'Blog/News',
            'nav.moderation': 'Moderation',
            'nav.status': 'My Status',
            'status.online': 'Working offline',
            'status.online.active': 'Working online',
            
            // Authorization
            'login.title': 'Login to Preparation System',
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
            'accessibility.voiceover': 'Voice Over',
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
            'dashboard.patient.add.error': 'Error adding patient',
            
            // Checklist
            'checklist.title': 'Surgery Preparation Checklist',
            'checklist.selectPatient': '— Select patient —',
            'checklist.patientData': 'Patient Data',
            'checklist.snils': 'SNILS',
            'checklist.passport': 'Passport',
            'checklist.age': 'Age',
            'checklist.birthDate': 'Birth Date',
            'checklist.policy': 'Policy',
            'checklist.diagnosis': 'Diagnosis',
            'checklist.requiredTests': 'Required Tests',
            'checklist.save': 'Save Checklist',
            'checklist.print': 'Print',
            'checklist.note': 'Patient will be notified about required tests',
            'checklist.saved': 'Checklist saved',
            'checklist.test.blood': 'Complete Blood Count',
            'checklist.test.biochemistry': 'Biochemistry',
            'checklist.test.coagulogram': 'Coagulogram',
            'checklist.test.ecg': 'ECG',
            'checklist.test.fluorography': 'Fluorography',
            'checklist.test.therapist': 'Therapist Examination',
            'checklist.test.hbs': 'HBsAg, Anti-HCV, RW',
            'checklist.test.biometry': 'Optical Biometry',
            'checklist.test.keratotopography': 'Keratotopography',
            'checklist.test.ultrasound': 'Eye Ultrasound',
            'checklist.required': 'Required',
            
            // IOL Calculator
            'iol.title': 'IOL Calculator',
            'iol.eyeParams': 'Eye Parameters',
            'iol.axial': 'Axial Length (mm)',
            'iol.target': 'Target Refraction (D)',
            'iol.formula': 'Formula',
            'iol.calculate': 'Calculate',
            'iol.results': 'Results',
            'iol.info': 'Recommended IOL is highlighted in green',
            'iol.power': 'IOL Power',
            'iol.prediction': 'Prediction',
            'iol.recommended': 'Recommended',
            
            // Uploads
            'uploads.title': 'Upload Studies',
            'uploads.dragDrop': 'Drag & drop files or click to select',
            'uploads.hint': '* Supported formats: JPG, PNG, PDF, DICOM',
            'uploads.completed': 'Files uploaded',
            'uploads.error': 'Upload error',
            
            // Appointment
            'appointment.title': 'Book an Appointment',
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
            'appointment.confirm': 'Confirm',
            'appointment.available': 'Available',
            'appointment.busy': 'Busy',
            'appointment.soon': 'In 10 minutes',
            'appointment.next': 'Next slot at 14:30',
            'appointment.experience': '{years} years exp.',
            'appointment.booked': 'Booking Confirmed',
            'appointment.success': 'Appointment booked successfully',
            'appointment.selectTime': 'Please select time',
            
            // Blog
            'blog.title': 'Blog and News',
            'blog.tab.life': 'For Life',
            'blog.tab.professional': 'Professional',
            'blog.sort.newest': 'Newest first',
            'blog.sort.popular': 'Most popular',
            'blog.loadMore': 'Load more',
            'blog.close': 'Close',
            'blog.readMore': 'Read more',
            'blog.views': 'views',
            'blog.likes': 'likes',
            'blog.comments': 'comments',
            'blog.share': 'Share',
            'blog.save': 'Save',
            'blog.search': 'Search articles...',
            
            'blog.article1.title': 'How to protect your eyes at computer',
            'blog.article1.excerpt': 'Daily computer work can harm your eyes. Learn how to protect them.',
            'blog.article2.title': 'Nutrition for eye health',
            'blog.article2.excerpt': 'What foods are necessary for maintaining visual acuity.',
            'blog.article3.title': 'Eye exercises: 5 effective workouts',
            'blog.article3.excerpt': 'Simple exercises to relieve tension.',
            'blog.article4.title': 'New cataract treatment methods',
            'blog.article4.excerpt': 'Overview of modern surgical techniques.',
            'blog.article5.title': 'Modern approaches to glaucoma treatment',
            'blog.article5.excerpt': 'Analysis of various treatment methods.',
            
            // Surgeon
            'surgeon.title': 'Patient Moderation',
            'surgeon.filter.all': 'All requests',
            'surgeon.filter.pending': 'Pending review',
            'surgeon.filter.approved': 'Approved',
            'surgeon.filter.rejected': 'Rejected',
            'surgeon.checklist': 'Checklist',
            'surgeon.approve': 'Approve',
            'surgeon.reject': 'Reject',
            'surgeon.view': 'View',
            
            // Patient
            'patient.title': 'Surgery Preparation Status',
            'patient.step1': 'Tests ordered',
            'patient.step1.date': 'Ordered on',
            'patient.step2': 'Taking tests',
            'patient.step2.status': 'Pending:',
            'patient.step3': 'Surgeon review',
            'patient.step3.status': 'Waiting for test results',
            'patient.step4': 'Surgery date',
            'patient.step4.status': 'To be scheduled after review',
            'patient.requiredTests': 'Required tests',
            'patient.nextVisit': 'Next visit: blood test 25.03.2025 at 09:00',
            'patient.test.completed': 'Completed',
            'patient.test.pending': 'Pending',
            
            // Support
            'support.title': 'Support Service',
            'support.welcome': 'Hello! How can I help you?',
            'support.sent': 'Message sent',
            
            // Notifications
            'notification.success': 'Success',
            'notification.error': 'Error',
            'notification.info': 'Info',
            'notification.sync.complete': 'Sync complete',
            'notification.no.data': 'No data to sync',
            'notification.welcome': 'Welcome to the system',
            'notification.page.unavailable': 'Page unavailable',
            'notification.syncing': 'Syncing...'
        }
    };

    // Функция для получения перевода с проверкой
    function t(key, defaultValue = '') {
        if (translations[currentLang] && translations[currentLang][key]) {
            return translations[currentLang][key];
        }
        // Если нет в выбранном языке, пробуем русский
        if (translations.ru && translations.ru[key]) {
            return translations.ru[key];
        }
        // Возвращаем ключ или значение по умолчанию
        return defaultValue || key;
    }

    // Функция применения переводов ко всем элементам
    function applyTranslations() {
        // Обновляем все элементы с data-i18n
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            const translation = t(key);
            
            if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
                if (element.placeholder) {
                    element.placeholder = translation;
                }
            } else if (element.tagName === 'OPTION') {
                element.textContent = translation;
            } else {
                // Сохраняем HTML-содержимое, если есть иконки
                const icon = element.querySelector('i');
                if (icon) {
                    element.innerHTML = icon.outerHTML + ' ' + translation;
                } else {
                    element.textContent = translation;
                }
            }
        });

        // Обновляем плейсхолдеры
        document.querySelectorAll('input[placeholder], textarea[placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (key) {
                element.placeholder = t(key);
            }
        });

        // Обновляем заголовки и подсказки
        document.querySelectorAll('[title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            if (key) {
                element.setAttribute('title', t(key));
            }
        });

        // Обновляем офлайн статус
        updateOnlineStatus();
    }

    // Инициализация
    initApp();
    
    function initApp() {
        // Языковое меню
        if (langBtn) {
            langBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                langDropdown.classList.toggle('hidden');
                if (accessibilityDropdown) accessibilityDropdown.classList.add('hidden');
            });
        }
        
        // Выбор языка
        langOptions.forEach(option => {
            option.addEventListener('click', function() {
                const lang = this.dataset.lang;
                changeLanguage(lang);
                langDropdown.classList.add('hidden');
                
                langOptions.forEach(opt => opt.classList.remove('active'));
                this.classList.add('active');
                
                if (langCurrent) {
                    langCurrent.textContent = lang === 'ru' ? 'РУ' : lang === 'sah' ? 'САХ' : 'EN';
                }
            });
        });
        
        // Меню доступности
        if (visionBtn) {
            visionBtn.addEventListener('click', function(e) {
                e.stopPropagation();
                accessibilityDropdown.classList.toggle('hidden');
                if (langDropdown) langDropdown.classList.add('hidden');
            });
        }
        
        // Закрытие выпадающих меню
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
        
        // Настройки доступности
        if (highContrastToggle) {
            highContrastToggle.addEventListener('change', function() {
                document.body.classList.toggle('high-contrast', this.checked);
                saveAccessibilitySettings();
            });
        }
        
        if (largeTextToggle) {
            largeTextToggle.addEventListener('change', function() {
                document.body.classList.toggle('large-text', this.checked);
                saveAccessibilitySettings();
            });
        }
        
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
        
        // Обработчики ролей
        roleButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                roleButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                currentRole = this.dataset.role;
            });
        });
        
        // Вход в систему
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            authScreen.classList.add('hidden');
            mainApp.classList.remove('hidden');
            
            updateRoleInterface();
            loadPage('dashboard');
            
            showNotification(t('notification.welcome'), 'success');
            speakText(t('notification.welcome'));
        });
        
        // Выход
        logoutBtn.addEventListener('click', function() {
            mainApp.classList.add('hidden');
            authScreen.classList.remove('hidden');
        });
        
        // Навигация
        navItems.forEach(item => {
            item.addEventListener('click', function(e) {
                e.preventDefault();
                const page = this.dataset.page;
                
                if (!isPageAccessible(page, currentRole)) {
                    showNotification(t('notification.page.unavailable'), 'error');
                    return;
                }
                
                navItems.forEach(i => i.classList.remove('active'));
                this.classList.add('active');
                loadPage(page);
            });
        });
        
        // Синхронизация
        syncBtn.addEventListener('click', function() {
            if (syncQueue.length > 0) {
                syncData();
            } else {
                showNotification(t('notification.no.data'), 'info');
            }
        });
        
        // Онлайн/офлайн статус
        window.addEventListener('online', updateOnlineStatus);
        window.addEventListener('offline', updateOnlineStatus);
        updateOnlineStatus();
        
        // Поддержка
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
        
        function sendSupportMessage() {
            const message = supportInput.value.trim();
            if (message) {
                const userMsg = document.createElement('div');
                userMsg.className = 'message user';
                userMsg.innerHTML = `
                    <div class="message-text">${message}</div>
                    <div class="message-time">${getCurrentTime()}</div>
                `;
                supportMessages.appendChild(userMsg);
                
                supportInput.value = '';
                supportMessages.scrollTop = supportMessages.scrollHeight;
                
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
    }
    
    function changeLanguage(lang) {
        currentLang = lang;
        applyTranslations();
        localStorage.setItem('preferredLanguage', lang);
    }
    
    function speakText(text) {
        if (!voiceoverToggle || !voiceoverToggle.checked) return;
        if (speechSynth) {
            speechSynth.cancel();
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = currentLang === 'ru' ? 'ru-RU' : currentLang === 'sah' ? 'ru-RU' : 'en-US';
            speechSynth.speak(utterance);
        }
    }
    
    function getCurrentTime() {
        const now = new Date();
        return `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    }
    
    function saveAccessibilitySettings() {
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
    
    function loadAccessibilitySettings() {
        const settings = JSON.parse(localStorage.getItem('accessibilitySettings'));
        if (settings) {
            if (highContrastToggle) highContrastToggle.checked = settings.highContrast;
            if (largeTextToggle) largeTextToggle.checked = settings.largeText;
            if (daltonismToggle) daltonismToggle.checked = settings.daltonism;
            if (voiceoverToggle) voiceoverToggle.checked = settings.voiceover;
            
            document.body.classList.toggle('high-contrast', settings.highContrast);
            document.body.classList.toggle('large-text', settings.largeText);
            
            if (settings.daltonism) {
                document.body.classList.add(settings.daltonismType || 'protanopia');
            }
        }
        
        const savedLang = localStorage.getItem('preferredLanguage');
        if (savedLang && translations[savedLang]) {
            changeLanguage(savedLang);
            if (langCurrent) {
                langCurrent.textContent = savedLang === 'ru' ? 'РУ' : savedLang === 'sah' ? 'САХ' : 'EN';
            }
            langOptions.forEach(opt => {
                opt.classList.toggle('active', opt.dataset.lang === savedLang);
            });
        }
    }
    
    function addColorBlindFilters() {
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("style", "position: absolute; width: 0; height: 0;");
        
        const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
        
        // Протанопия
        const filterProtanopia = document.createElementNS("http://www.w3.org/2000/svg", "filter");
        filterProtanopia.setAttribute("id", "protanopia");
        const feProtanopia = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
        feProtanopia.setAttribute("type", "matrix");
        feProtanopia.setAttribute("values", "0.567, 0.433, 0, 0, 0, 0.558, 0.442, 0, 0, 0, 0, 0.242, 0.758, 0, 0, 0, 0, 0, 1, 0");
        filterProtanopia.appendChild(feProtanopia);
        defs.appendChild(filterProtanopia);
        
        // Дейтеранопия
        const filterDeuteranopia = document.createElementNS("http://www.w3.org/2000/svg", "filter");
        filterDeuteranopia.setAttribute("id", "deuteranopia");
        const feDeuteranopia = document.createElementNS("http://www.w3.org/2000/svg", "feColorMatrix");
        feDeuteranopia.setAttribute("type", "matrix");
        feDeuteranopia.setAttribute("values", "0.625, 0.375, 0, 0, 0, 0.7, 0.3, 0, 0, 0, 0, 0.3, 0.7, 0, 0, 0, 0, 0, 1, 0");
        filterDeuteranopia.appendChild(feDeuteranopia);
        defs.appendChild(filterDeuteranopia);
        
        // Тританопия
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
    
    function isPageAccessible(page, role) {
        const restricted = {
            'feldsher': ['surgeon', 'patient-view'],
            'surgeon': ['patient-view'],
            'patient': ['checklist', 'iol-calc', 'uploads', 'surgeon']
        };
        return !restricted[role] || !restricted[role].includes(page);
    }
    
    function updateRoleInterface() {
        const roleNames = {
            'feldsher': t('login.role.feldsher'),
            'surgeon': t('login.role.surgeon'),
            'patient': t('login.role.patient')
        };
        
        roleIndicator.innerHTML = `<i class="fas fa-user-md"></i><span>${roleNames[currentRole]}</span>`;
        
        if (surgeonMenu) surgeonMenu.style.display = currentRole === 'surgeon' ? 'flex' : 'none';
        if (patientMenu) patientMenu.style.display = currentRole === 'patient' ? 'flex' : 'none';
        
        if (currentRole === 'patient') {
            const checklist = document.querySelector('[data-page="checklist"]');
            const iol = document.querySelector('[data-page="iol-calc"]');
            const uploads = document.querySelector('[data-page="uploads"]');
            
            if (checklist) checklist.style.display = 'none';
            if (iol) iol.style.display = 'none';
            if (uploads) uploads.style.display = 'none';
        }
    }
    
    function loadPage(pageName) {
        const template = document.getElementById(`${pageName}-template`);
        if (template) {
            const clone = document.importNode(template.content, true);
            content.innerHTML = '';
            content.appendChild(clone);
            
            applyTranslations();
            initPage(pageName);
        }
    }
    
    function initPage(pageName) {
        switch(pageName) {
            case 'dashboard':
                initDashboard();
                break;
            case 'checklist':
                initChecklist();
                break;
            case 'iol-calc':
                initIolCalc();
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
    
    function initDashboard() {
        const patientsList = document.getElementById('patientsList');
        const addPatientBtn = document.getElementById('addPatientBtn');
        const filterButtons = document.querySelectorAll('.filter-btn');
        const forceSync = document.getElementById('forceSync');
        
        loadPatients();
        
        function loadPatients(filter = 'all') {
            const filtered = filter === 'all' ? patients : patients.filter(p => p.status === filter);
            
            if (filtered.length === 0) {
                patientsList.innerHTML = '<p class="no-patients">' + t('dashboard.no.patients') + '</p>';
                return;
            }
            
            patientsList.innerHTML = filtered.map(patient => {
                const statusText = patient.status === 'red' ? t('dashboard.filter.red') : 
                                  patient.status === 'yellow' ? t('dashboard.filter.yellow') : 
                                  t('dashboard.filter.green');
                
                return `
                    <div class="patient-card ${patient.status}" data-id="${patient.id}">
                        <div class="patient-info">
                            <h3>${patient.name}</h3>
                            <p><i class="fas fa-calendar"></i> ${patient.age} ${t('checklist.age')} • <i class="fas fa-stethoscope"></i> ${patient.diagnosis} • <i class="fas fa-clock"></i> ${t('patient.step1.date')}: ${patient.lastVisit}</p>
                        </div>
                        <div class="patient-status">
                            ${statusText}
                        </div>
                    </div>
                `;
            }).join('');
            
            document.querySelectorAll('.patient-card').forEach(card => {
                card.addEventListener('click', function() {
                    const patientId = parseInt(this.dataset.id);
                    if (currentRole === 'feldsher') {
                        loadPage('checklist');
                        setTimeout(() => {
                            const patientSelect = document.getElementById('patientSelect');
                            if (patientSelect) {
                                patientSelect.value = patientId;
                                loadPatientChecklist(patientId);
                            }
                        }, 100);
                    }
                });
            });
        }
        
        filterButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                filterButtons.forEach(b => b.classList.remove('active'));
                this.classList.add('active');
                loadPatients(this.dataset.filter);
            });
        });
        
        if (addPatientBtn) {
            addPatientBtn.addEventListener('click', function() {
                showAddPatientModal();
            });
        }
        
        if (forceSync) {
            forceSync.addEventListener('click', function() {
                syncData();
            });
        }
    }
    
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
        
        document.getElementById('closePatientModal').addEventListener('click', () => modal.remove());
        document.getElementById('cancelPatientBtn').addEventListener('click', () => modal.remove());
        
        document.getElementById('savePatientBtn').addEventListener('click', function() {
            const name = document.getElementById('newPatientName').value;
            if (!name) {
                alert(t('checklist.patientData'));
                return;
            }
            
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
            
            // Обновляем список
            loadPatients();
        });
    }
    
    function initChecklist() {
        const patientSelect = document.getElementById('patientSelect');
        const checklistItems = document.getElementById('checklistItems');
        const saveBtn = document.getElementById('saveChecklist');
        const printBtn = document.getElementById('printChecklist');
        const progressBar = document.getElementById('progressBar');
        
        // Загружаем пациентов в селект
        loadPatientSelect();
        
        // Пункты чек-листа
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
        
        function loadPatientSelect() {
            patientSelect.innerHTML = '<option value="">' + t('checklist.selectPatient') + '</option>' +
                patients.map(p => `<option value="${p.id}">${p.name}</option>`).join('');
        }
        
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
            
            document.querySelectorAll('.checklist-item input').forEach(cb => {
                cb.addEventListener('change', updateProgress);
            });
            
            updateProgress();
        }
        
        function updateProgress() {
            const total = checklistTests.length;
            const checked = document.querySelectorAll('.checklist-item input:checked').length;
            const percent = total ? (checked / total) * 100 : 0;
            if (progressBar) progressBar.style.width = `${percent}%`;
            if (saveBtn) saveBtn.disabled = checked === 0;
        }
        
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
        
        if (saveBtn) {
            saveBtn.addEventListener('click', function() {
                const patientId = parseInt(patientSelect.value);
                const patient = patients.find(p => p.id === patientId);
                
                if (patient) {
                    document.querySelectorAll('.checklist-item input').forEach(cb => {
                        const testId = cb.dataset.id;
                        patient.checklist[testId] = cb.checked;
                    });
                    
                    // Обновляем статус пациента на основе выполненных анализов
                    const totalTests = checklistTests.length;
                    const requiredTests = checklistTests.filter(t => t.required).length;
                    const completedRequired = checklistTests.filter(t => t.required && patient.checklist[t.id]).length;
                    
                    if (completedRequired === requiredTests) {
                        patient.status = 'green';
                    } else if (completedRequired > 0) {
                        patient.status = 'yellow';
                    }
                    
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
        
        if (printBtn) {
            printBtn.addEventListener('click', function() {
                window.print();
            });
        }
    }
    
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
    
    function initIolCalc() {
        const calcBtn = document.getElementById('calcIOL');
        const results = document.getElementById('iolResults');
        
        if (calcBtn) {
            calcBtn.addEventListener('click', function() {
                const k1 = parseFloat(document.getElementById('k1').value) || 43.5;
                const k2 = parseFloat(document.getElementById('k2').value) || 44.2;
                const acd = parseFloat(document.getElementById('acd').value) || 3.2;
                const axial = parseFloat(document.getElementById('axial').value) || 23.5;
                const target = parseFloat(document.getElementById('target').value) || 0;
                const formula = document.getElementById('iolFormula')?.value || 'srkt';
                
                // Расчет по формуле SRK/T (упрощенный)
                const avgK = (k1 + k2) / 2;
                const Aconstant = 118.4;
                
                let iolBase;
                if (formula === 'srkt') {
                    iolBase = Aconstant - 2.5 * axial - 0.9 * avgK;
                } else if (formula === 'holladay') {
                    iolBase = Aconstant - 2.3 * axial - 0.8 * avgK + 0.3 * acd;
                } else {
                    iolBase = Aconstant - 2.4 * axial - 0.85 * avgK + 0.2 * acd;
                }
                
                iolBase = Math.round(iolBase * 2) / 2;
                
                let html = '<h3>' + t('iol.results') + '</h3>';
                html += '<div class="iol-chart">';
                
                for (let i = -3; i <= 3; i++) {
                    const iolPower = (iolBase + i * 0.5).toFixed(1);
                    const prediction = (target + (i * 0.2)).toFixed(2);
                    const isRecommended = i === 0;
                    
                    html += `
                        <div class="iol-result-row ${isRecommended ? 'recommended' : ''}">
                            <span class="iol-power">${t('iol.power')} ${iolPower} D</span>
                            <span class="iol-prediction">
                                <span class="prediction-value">${prediction} D</span>
                                ${isRecommended ? ' ⭐ ' + t('iol.recommended') : ''}
                            </span>
                        </div>
                    `;
                }
                
                html += '</div>';
                
                if (results) {
                    results.innerHTML = html;
                }
                
                showNotification(t('iol.calculate'), 'success');
                speakText(t('iol.calculate'));
            });
        }
    }
    
    function initUploads() {
        const uploadArea = document.getElementById('uploadArea');
        const fileInput = document.getElementById('fileInput');
        const uploadList = document.getElementById('uploadList');
        
        if (uploadArea) {
            uploadArea.addEventListener('click', function() {
                if (fileInput) fileInput.click();
            });
            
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
        
        if (fileInput) {
            fileInput.addEventListener('change', function() {
                handleFiles(this.files);
            });
        }
        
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
    
    function initAppointment() {
        const specialistsList = document.getElementById('specialistsList');
        const modal = document.getElementById('appointmentModal');
        const closeModalBtn = document.getElementById('closeModalBtn');
        const cancelBtn = document.getElementById('cancelAppointmentBtn');
        const confirmBtn = document.getElementById('confirmAppointmentBtn');
        const selectedSpecialistInfo = document.getElementById('selectedSpecialistInfo');
        const timeSlots = document.getElementById('timeSlots');
        
        let currentSpecialist = null;
        let selectedTime = null;
        
        const specialists = [
            { id: 1, name: 'Иванова Елена Петровна', specialty: 'ophthalmologist', specialtyDisplay: t('appointment.ophthalmologist'), experience: 15, rating: 4.8, reviews: 127, availability: 'available', avatar: '👩‍⚕️' },
            { id: 2, name: 'Петров Алексей Сергеевич', specialty: 'surgeon', specialtyDisplay: t('appointment.surgeon'), experience: 22, rating: 4.9, reviews: 234, availability: 'busy', avatar: '👨‍⚕️' },
            { id: 3, name: 'Сидорова Мария Ивановна', specialty: 'ophthalmologist', specialtyDisplay: t('appointment.ophthalmologist'), experience: 8, rating: 4.6, reviews: 89, availability: 'soon', avatar: '👩‍⚕️' },
            { id: 4, name: 'Николаев Дмитрий Николаевич', specialty: 'therapist', specialtyDisplay: t('appointment.therapist'), experience: 12, rating: 4.7, reviews: 156, availability: 'next', avatar: '👨‍⚕️' },
            { id: 5, name: 'Алексеева Анна Владимировна', specialty: 'diagnostician', specialtyDisplay: t('appointment.diagnostician'), experience: 5, rating: 4.5, reviews: 45, availability: 'available', avatar: '👩‍⚕️' }
        ];
        
        function loadSpecialists(filterSpecialty = 'all') {
            if (!specialistsList) return;
            
            let filtered = specialists;
            if (filterSpecialty !== 'all') {
                filtered = specialists.filter(s => s.specialty === filterSpecialty);
            }
            
            specialistsList.innerHTML = filtered.map(s => {
                let availabilityText = '';
                let availabilityClass = '';
                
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
                            <div class="specialist-experience"><i class="fas fa-briefcase"></i> ${t('appointment.experience').replace('{years}', s.experience)}</div>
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
            
            document.querySelectorAll('.btn-appointment').forEach(btn => {
                btn.addEventListener('click', function(e) {
                    e.stopPropagation();
                    const id = parseInt(this.dataset.id);
                    const specialist = specialists.find(s => s.id === id);
                    if (specialist) bookAppointment(specialist);
                });
            });
        }
        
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
            
            if (timeSlots) {
                const slots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30'];
                const busySlots = ['12:00', '13:30', '15:00'];
                
                timeSlots.innerHTML = slots.map(time => `
                    <button class="time-slot ${busySlots.includes(time) ? 'disabled' : ''}" data-time="${time}" ${busySlots.includes(time) ? 'disabled' : ''}>
                        ${time}
                    </button>
                `).join('');
                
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
        
        function closeModal() {
            if (modal) modal.classList.add('hidden');
            currentSpecialist = null;
            selectedTime = null;
        }
        
        if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
        if (cancelBtn) cancelBtn.addEventListener('click', closeModal);
        
        if (confirmBtn) {
            confirmBtn.addEventListener('click', function() {
                if (!selectedTime) {
                    alert(t('appointment.selectTime'));
                    return;
                }
                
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
        
        window.addEventListener('click', function(e) {
            if (e.target === modal) closeModal();
        });
        
        const specialtyFilter = document.getElementById('specialtyFilter');
        if (specialtyFilter) {
            specialtyFilter.addEventListener('change', function() {
                loadSpecialists(this.value);
            });
        }
        
        loadSpecialists();
    }
    
    function initBlog() {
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
        
        const articles = [
            { id: 1, tab: 'life', titleKey: 'blog.article1.title', excerptKey: 'blog.article1.excerpt', image: 'https://images.unsplash.com/photo-1587613865763-4b8b0d19e8ab?w=400', date: '2025-03-15', views: 1245, likes: 87 },
            { id: 2, tab: 'life', titleKey: 'blog.article2.title', excerptKey: 'blog.article2.excerpt', image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400', date: '2025-03-12', views: 987, likes: 56 },
            { id: 3, tab: 'life', titleKey: 'blog.article3.title', excerptKey: 'blog.article3.excerpt', image: 'https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400', date: '2025-03-10', views: 2134, likes: 156 },
            { id: 4, tab: 'professional', titleKey: 'blog.article4.title', excerptKey: 'blog.article4.excerpt', image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=400', date: '2025-03-14', views: 892, likes: 67 },
            { id: 5, tab: 'professional', titleKey: 'blog.article5.title', excerptKey: 'blog.article5.excerpt', image: 'https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=400', date: '2025-03-11', views: 745, likes: 45 }
        ];
        
        function loadArticles(reset = true) {
            if (reset) {
                page = 1;
                if (blogFeed) blogFeed.innerHTML = '';
            }
            
            let filtered = articles.filter(a => a.tab === currentTab);
            
            if (searchQuery) {
                const query = searchQuery.toLowerCase();
                filtered = filtered.filter(a => 
                    (t(a.titleKey) || '').toLowerCase().includes(query) ||
                    (t(a.excerptKey) || '').toLowerCase().includes(query)
                );
            }
            
            filtered.sort((a, b) => {
                if (sortBy === 'newest') {
                    return new Date(b.date) - new Date(a.date);
                } else {
                    return b.views - a.views;
                }
            });
            
            const toShow = filtered.slice(0, page * 3);
            
            if (blogFeed) {
                if (reset) blogFeed.innerHTML = '';
                
                toShow.forEach(article => {
                    const date = new Date(article.date).toLocaleDateString('ru-RU');
                    const card = document.createElement('div');
                    card.className = 'article-card';
                    card.dataset.id = article.id;
                    card.innerHTML = `
                        <div class="article-image" style="background-image: linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.1) 100%), url('${article.image}')">
                            <span class="article-category ${article.tab}">${t(article.tab === 'life' ? 'blog.tab.life' : 'blog.tab.professional')}</span>
                        </div>
                        <div class="article-content">
                            <div class="article-meta">
                                <span><i class="fas fa-calendar"></i> ${date}</span>
                                <span><i class="fas fa-eye"></i> ${article.views}</span>
                            </div>
                            <h3>${t(article.titleKey)}</h3>
                            <p class="article-excerpt">${t(article.excerptKey)}</p>
                            <div class="article-footer">
                                <div class="article-stats">
                                    <span><i class="fas fa-heart"></i> ${article.likes}</span>
                                </div>
                                <span class="read-more">${t('blog.readMore')} <i class="fas fa-arrow-right"></i></span>
                            </div>
                        </div>
                    `;
                    
                    card.addEventListener('click', () => openArticle(article));
                    blogFeed.appendChild(card);
                });
            }
            
            if (loadMoreBtn) {
                loadMoreBtn.style.display = toShow.length >= filtered.length ? 'none' : 'inline-block';
            }
        }
        
        function openArticle(article) {
            if (articleTitle) articleTitle.textContent = t(article.titleKey);
            if (articleContent) {
                const date = new Date(article.date).toLocaleDateString('ru-RU', { year: 'numeric', month: 'long', day: 'numeric' });
                
                articleContent.innerHTML = `
                    <div class="article-content-full">
                        <div class="article-meta-large">
                            <span><i class="fas fa-calendar"></i> ${date}</span>
                            <span><i class="fas fa-eye"></i> ${article.views} ${t('blog.views')}</span>
                        </div>
                        <div class="article-image-large" style="background-image: url('${article.image}')"></div>
                        <div class="article-text">
                            <p>${t(article.excerptKey)}</p>
                            <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
                            <h3>${t('blog.readMore')}</h3>
                            <ul>
                                <li>${t('blog.article1.title')}</li>
                                <li>${t('blog.article2.title')}</li>
                                <li>${t('blog.article3.title')}</li>
                            </ul>
                        </div>
                        <div class="article-actions">
                            <button class="article-action-btn" onclick="event.stopPropagation(); this.classList.toggle('liked')">
                                <i class="fas fa-heart"></i> ${article.likes}
                            </button>
                            <button class="article-action-btn" onclick="event.stopPropagation()">
                                <i class="fas fa-share-alt"></i> ${t('blog.share')}
                            </button>
                        </div>
                    </div>
                `;
            }
            if (articleModal) articleModal.classList.remove('hidden');
        }
        
        function closeArticleModal() {
            if (articleModal) articleModal.classList.add('hidden');
        }
        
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
        
        if (loadMoreBtn) {
            loadMoreBtn.addEventListener('click', function() {
                page++;
                loadArticles(false);
            });
        }
        
        if (blogSearch) {
            blogSearch.addEventListener('input', function() {
                searchQuery = this.value;
                loadArticles(true);
            });
        }
        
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
        
        loadArticles(true);
    }
    
    function initSurgeon() {
        const moderationList = document.getElementById('moderationList');
        const statusFilter = document.getElementById('moderationStatus');
        
        if (!moderationList) return;
        
        function loadModeration(status = 'all') {
            let filtered = patients.filter(p => p.status !== 'green' || status === 'all');
            
            if (status === 'pending') {
                filtered = patients.filter(p => p.status === 'yellow');
            } else if (status === 'approved') {
                filtered = patients.filter(p => p.status === 'green');
            }
            
            if (filtered.length === 0) {
                moderationList.innerHTML = '<p class="no-patients">' + t('dashboard.no.patients') + '</p>';
                return;
            }
            
            moderationList.innerHTML = filtered.map(patient => {
                const totalTests = Object.keys(patient.checklist).length;
                const completedTests = Object.values(patient.checklist).filter(v => v).length;
                const percent = Math.round((completedTests / totalTests) * 100);
                
                let statusClass = 'pending';
                let statusText = t('surgeon.filter.pending');
                
                if (patient.status === 'green') {
                    statusClass = 'approved';
                    statusText = t('surgeon.filter.approved');
                } else if (patient.status === 'yellow' && completedTests > 0) {
                    statusClass = 'pending';
                    statusText = t('surgeon.filter.pending');
                }
                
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
    
    function initPatientView() {
        const testsList = document.getElementById('testsList');
        
        const patient = patients[0];
        if (!patient) return;
        
        const totalTests = Object.keys(patient.checklist).length;
        const completedTests = Object.values(patient.checklist).filter(v => v).length;
        
        const step2 = document.getElementById('step2');
        if (step2) {
            const statusText = step2.querySelector('p');
            if (statusText) {
                statusText.innerHTML = `${t('patient.step2.status')} ${completedTests}/${totalTests}`;
            }
        }
        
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
    
    function updateOnlineStatus() {
        isOnline = navigator.onLine;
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
    
    function updateSyncBadge() {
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
    
    function syncData() {
        if (!isOnline) {
            showNotification(t('status.online'), 'error');
            return;
        }
        
        showNotification(t('notification.syncing'), 'info');
        
        setTimeout(() => {
            syncQueue = [];
            updateSyncBadge();
            showNotification(t('notification.sync.complete'), 'success');
            speakText(t('notification.sync.complete'));
        }, 2000);
    }
    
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
});