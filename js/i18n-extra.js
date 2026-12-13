/*!
 * TimeBook TG · js/i18n-extra.js
 * Nya texter för det nya gränssnittet, i alla 6 språk (sv, es, en, ru, pl, th).
 * Slås ihop med det befintliga `translations`-objektet i app.js.
 */
(function () {
  if (typeof translations === 'undefined') return;
  const extra = {
    sv: {
      ui_overview: 'Översikt', ui_welcome: 'Välkommen tillbaka', ui_hello: 'Hej',
      ui_auth_headline: 'Tidrapportering för fältet och kontoret',
      ui_auth_lead: 'Registrera arbetstid, projekt och anteckningar – synkroniserat i realtid mellan alla dina enheter.',
      ui_auth_p1: 'Realtidssynk mellan dator och mobil', ui_auth_p2: 'PDF-, Word- och skärmrapporter', ui_auth_p3: 'Säker inloggning per användare',
      ui_tagline: 'Kvalitet · Samarbete · Ansvar',
      ui_duration: 'Arbetstid', ui_hours_short: 'h',
      ui_pdf_sub: 'Arbetsrapport för valt intervall', ui_word_sub: 'Redigerbart dokument (.doc)', ui_screen_sub: 'Sök, granska och skriv ut',
      ui_apps: 'Geomira-appar', ui_shortcuts: 'Kortkommandon', ui_profile: 'Profil',
      ui_company_settings_sub: 'Visas i rapporternas sidhuvud', ui_show_password: 'Visa lösenord',
      ui_new_entry: 'Ny post', ui_entries_hint: 'Klicka på en månad för att visa poster'
    },
    es: {
      ui_overview: 'Resumen', ui_welcome: 'Bienvenido de nuevo', ui_hello: 'Hola',
      ui_auth_headline: 'Registro de horas para obra y oficina',
      ui_auth_lead: 'Registra horas, proyectos y notas, sincronizados en tiempo real entre todos tus dispositivos.',
      ui_auth_p1: 'Sincronización en tiempo real PC y móvil', ui_auth_p2: 'Informes PDF, Word y en pantalla', ui_auth_p3: 'Acceso seguro por usuario',
      ui_tagline: 'Calidad · Colaboración · Responsabilidad',
      ui_duration: 'Tiempo trabajado', ui_hours_short: 'h',
      ui_pdf_sub: 'Informe de trabajo del periodo', ui_word_sub: 'Documento editable (.doc)', ui_screen_sub: 'Buscar, revisar e imprimir',
      ui_apps: 'Apps de Geomira', ui_shortcuts: 'Atajos de teclado', ui_profile: 'Perfil',
      ui_company_settings_sub: 'Aparece en la cabecera de los informes', ui_show_password: 'Mostrar contraseña',
      ui_new_entry: 'Nuevo registro', ui_entries_hint: 'Haz clic en un mes para ver los registros'
    },
    en: {
      ui_overview: 'Overview', ui_welcome: 'Welcome back', ui_hello: 'Hi',
      ui_auth_headline: 'Time reporting for the field and the office',
      ui_auth_lead: 'Log hours, projects and notes – synced in real time across all your devices.',
      ui_auth_p1: 'Real-time sync between desktop and mobile', ui_auth_p2: 'PDF, Word and on-screen reports', ui_auth_p3: 'Secure sign-in per user',
      ui_tagline: 'Quality · Collaboration · Responsibility',
      ui_duration: 'Worked time', ui_hours_short: 'h',
      ui_pdf_sub: 'Work report for a date range', ui_word_sub: 'Editable document (.doc)', ui_screen_sub: 'Search, review and print',
      ui_apps: 'Geomira apps', ui_shortcuts: 'Keyboard shortcuts', ui_profile: 'Profile',
      ui_company_settings_sub: 'Shown in report headers', ui_show_password: 'Show password',
      ui_new_entry: 'New entry', ui_entries_hint: 'Click a month to show its entries'
    },
    ru: {
      ui_overview: 'Обзор', ui_welcome: 'С возвращением', ui_hello: 'Привет',
      ui_auth_headline: 'Учёт рабочего времени на объекте и в офисе',
      ui_auth_lead: 'Записывайте часы, проекты и заметки – с синхронизацией в реальном времени на всех устройствах.',
      ui_auth_p1: 'Синхронизация ПК и телефона', ui_auth_p2: 'Отчёты PDF, Word и на экране', ui_auth_p3: 'Безопасный вход для каждого',
      ui_tagline: 'Качество · Сотрудничество · Ответственность',
      ui_duration: 'Отработано', ui_hours_short: 'ч',
      ui_pdf_sub: 'Отчёт за выбранный период', ui_word_sub: 'Редактируемый документ (.doc)', ui_screen_sub: 'Поиск, просмотр и печать',
      ui_apps: 'Приложения Geomira', ui_shortcuts: 'Горячие клавиши', ui_profile: 'Профиль',
      ui_company_settings_sub: 'Показывается в заголовке отчётов', ui_show_password: 'Показать пароль',
      ui_new_entry: 'Новая запись', ui_entries_hint: 'Нажмите на месяц, чтобы увидеть записи'
    },
    pl: {
      ui_overview: 'Przegląd', ui_welcome: 'Witaj ponownie', ui_hello: 'Cześć',
      ui_auth_headline: 'Ewidencja czasu pracy na budowie i w biurze',
      ui_auth_lead: 'Rejestruj godziny, projekty i notatki – synchronizowane na żywo na wszystkich urządzeniach.',
      ui_auth_p1: 'Synchronizacja komputer–telefon na żywo', ui_auth_p2: 'Raporty PDF, Word i na ekranie', ui_auth_p3: 'Bezpieczne logowanie',
      ui_tagline: 'Jakość · Współpraca · Odpowiedzialność',
      ui_duration: 'Czas pracy', ui_hours_short: 'h',
      ui_pdf_sub: 'Raport pracy za okres', ui_word_sub: 'Edytowalny dokument (.doc)', ui_screen_sub: 'Szukaj, przeglądaj i drukuj',
      ui_apps: 'Aplikacje Geomira', ui_shortcuts: 'Skróty klawiszowe', ui_profile: 'Profil',
      ui_company_settings_sub: 'Widoczne w nagłówku raportów', ui_show_password: 'Pokaż hasło',
      ui_new_entry: 'Nowy wpis', ui_entries_hint: 'Kliknij miesiąc, aby zobaczyć wpisy'
    },
    th: {
      ui_overview: 'ภาพรวม', ui_welcome: 'ยินดีต้อนรับกลับ', ui_hello: 'สวัสดี',
      ui_auth_headline: 'บันทึกเวลาทำงานทั้งหน้างานและสำนักงาน',
      ui_auth_lead: 'บันทึกชั่วโมง โครงการ และบันทึกย่อ – ซิงค์แบบเรียลไทม์ทุกอุปกรณ์',
      ui_auth_p1: 'ซิงค์คอมพิวเตอร์และมือถือแบบเรียลไทม์', ui_auth_p2: 'รายงาน PDF, Word และบนหน้าจอ', ui_auth_p3: 'เข้าสู่ระบบอย่างปลอดภัย',
      ui_tagline: 'คุณภาพ · ความร่วมมือ · ความรับผิดชอบ',
      ui_duration: 'เวลาทำงาน', ui_hours_short: 'ชม.',
      ui_pdf_sub: 'รายงานการทำงานตามช่วงวันที่', ui_word_sub: 'เอกสารแก้ไขได้ (.doc)', ui_screen_sub: 'ค้นหา ตรวจสอบ และพิมพ์',
      ui_apps: 'แอป Geomira', ui_shortcuts: 'ปุ่มลัด', ui_profile: 'โปรไฟล์',
      ui_company_settings_sub: 'แสดงที่หัวรายงาน', ui_show_password: 'แสดงรหัสผ่าน',
      ui_new_entry: 'รายการใหม่', ui_entries_hint: 'คลิกเดือนเพื่อดูรายการ'
    }
  };
  Object.keys(extra).forEach(lang => {
    translations[lang] = Object.assign({}, extra[lang], translations[lang] || {});
  });
})();
