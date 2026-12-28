/*!
 * TimeBook TG · js/app.js
 * Team Geomira AB · Tidrapportering
 * Huvudlogik (flyttad från index.html utan ändrad datamodell).
 * Data i Firebase RTDB: users/{uid}/records | projects | companies | companySettings
 */
    const firebaseConfig = {
      apiKey: "AIzaSyAI-VxrbSC-d1WscOkpY9d8NaEUgdjneeE",
      authDomain: "tidbok-df555.firebaseapp.com",
      databaseURL: "https://tidbok-df555-default-rtdb.europe-west1.firebasedatabase.app",
      projectId: "tidbok-df555",
      storageBucket: "tidbok-df555.firebasestorage.app",
      messagingSenderId: "467331966400",
      appId: "1:467331966400:web:abb6949a76918f2eb8d425"
    };
    
    firebase.initializeApp(firebaseConfig);
    const auth = firebase.auth();
    const database = firebase.database();
    const { jsPDF } = window.jspdf;
    

    // ---- Säkerhet: escapar användartext innan den sätts i innerHTML ----
    function escapeHtml(str) {
      return String(str ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    }

    const state = {
      user: null,
      companies: {},
      projects: {},
      records: {},
      weeklyChart: null,
      projectChart: null,
      currentYearFilter: new Date().getFullYear(),
      currentMonthFilter: 'all',
      currentCompanyFilter: 'all',
      currentProjectFilter: 'all',
      isOnline: true,
      currentLanguage: 'sv',
      companySettings: {},
      recordsLimit: 10,
      recordsOffset: 0,
      displayedRecords: [],
      editingProjectId: null,
      projectFormDirty: false,
      editingCompanyId: null,
      companyFormDirty: false,
      exportType: 'pdf',
      filteredRecords: []
    };
    
    document.getElementById("forgot-password").addEventListener("click", async (e) => {
      e.preventDefault();
      const email = document.getElementById("login-email").value.trim();
      if (!email) {
        alert("⚠️ Ange din e-postadress först / Ingresa tu correo electrónico primero.");
        return;
      }
      try {
        await auth.sendPasswordResetEmail(email);
        alert("📧 Ett återställningsmejl har skickats / Se ha enviado un correo para restablecer la contraseña.");
      } catch (error) {
        console.error("Password reset error:", error);
        alert("❌ Kunde inte skicka mejlet: " + error.message);
      }
    });
    
    const translations = {
      'sv': {
        'app-title': 'TimeBook Pro',
        'synchronized': 'Synkroniserad',
        'syncing': 'Synkroniserar...',
        'offline': 'Offline',
        'sync_description': 'Realtidssynkronisering - Åtkomst från vilken enhet som helst',
        'login': 'Logga in',
        'signup': 'Registrera dig',
        'email': 'E-post',
        'password': 'Lösenord',
        'forgot_password': 'Glömt lösenord?',
        'first_name': 'Förnamn',
        'last_name': 'Efternamn',
        'confirm_password': 'Bekräfta lösenord',
        'register_hours': 'Registrera timmar',
        'date': 'Datum',
        'project': 'Projekt',
        'select_project': 'Välj ett projekt',
        'start_time': 'Starttid',
        'end_time': 'Sluttid',
        'break_time': 'Rasttid (minuter)',
        'notes': 'Anteckningar',
        'coworkers': 'Kollegor',
        'coworkers_placeholder': 'Anna, Erik, etc.',
        'cancel': 'Avbryt',
        'save_record': 'Spara post',
        'records_history': 'Historik',
        'year': 'År',
        'month': 'Månad',
        'week': 'Vecka',
        'all_months': 'Alla månader',
        'all_weeks': 'Alla veckor',
        'all_projects': 'Alla projekt',
        'no_records_found': 'Inga poster hittades',
        'export': 'Exportera',
        'export_pdf': 'Exportera PDF',
        'export_word': 'Exportera Word',
        'user_info': 'Användarinformation',
        'edit_user': 'Redigera användare',
        'total_hours': 'Totalt antal timmar',
        'total_days': 'Totalt antal dagar',
        'current_week_hours': 'Denna veckas timmar',
        'current_month_hours': 'Denna månads timmar',
        'visual_statistics': 'Visuell statistik',
        'hours_per_week': 'Timmar per vecka',
        'monthly': 'Månadsvis',
        'quarterly': 'Kvartalsvis',
        'project_distribution': 'Projektfördelning',
        'hours_summary': 'Timsummering',
        'worked_hours': 'Arbetade timmar',
        'break': 'Rast',
        'total': 'Totalt:',
        'project_management': 'Projekthantering',
        'view_projects': 'Visa projekt',
        'add_project': 'Lägg till projekt',
        'project_name': 'Projektnamn',
        'project_code': 'Projektkod',
        'edit_profile': 'Redigera profil',
        'phone': 'Telefon',
        'save': 'Spara',
        'edit_record': 'Redigera post',
        'delete': 'Radera',
        'hours_report': 'Arbetstidsrapport',
        'hours_management_system': 'Timrapporteringssystem',
        'generation_date': 'Genereringsdatum:',
        'period': 'Period:',
        'report_generated': 'Denna rapport genererades automatiskt av TimeBook Pro',
        'all_rights_reserved': 'Alla rättigheter förbehålls',
        'logout': 'Logga ut',
        'break_0': '0 minuter',
        'break_30': 'En halvtimme',
        'break_60': '1 timme',
        'break_120': '2 timmar',
        'load_more': 'Ladda fler',
        'company_settings': 'Företagsinställningar',
        'company_name': 'Företagsnamn (valfritt)',
        'company_address': 'Adress',
        'postal_code': 'Postnummer och ort',
        'org_number': 'Organisationsnummer',
        'save_settings': 'Spara inställningar',
        'settings': 'Inställningar',
        'start_date': 'Startdatum',
        'end_date': 'Slutdatum',
        'sort_by': 'Sortera efter',
        'order': 'Ordning',
        'ascending': 'Stigande',
        'descending': 'Fallande',
        'generate_report': 'Generera rapport',
        'confirm_delete': 'Är du säker på att du vill radera denna post?',
        'record_saved': 'Post sparad',
        'record_updated': 'Post uppdaterad',
        'record_deleted': 'Post raderad',
        'project_added': 'Projekt tillagt',
        'project_updated': 'Projekt uppdaterat',
        'profile_updated': 'Profil uppdaterad',
        'settings_updated': 'Inställningar sparade',
        'required_fields': 'Vänligen fyll i alla obligatoriska fält',
        'password_mismatch': 'Lösenorden matchar inte',
        'save_error': 'Ett fel uppstod vid sparande: ',
        'update_error': 'Ett fel uppstod vid uppdatering: ',
        'delete_error': 'Ett fel uppstod vid radering: ',
        'export_success': 'Export lyckades',
        'import_success': 'Import lyckades',
        'import_error': 'Ett fel uppstod vid import: ',
        'invalid_format': 'Ogiltigt filformat',
        'language_swedish': 'Svenska',
        'language_spanish': 'Español',
        'language_english': 'English',
        'language_russian': 'Русский',
        'language_polish': 'Polski',
        'language_thai': 'ไทย',
        'by_author': 'av Geomira',
        'print_report': 'Visa på skärmen',
        'current_month': 'Aktuell månad',
        'print': 'Visa',
        'january': 'Januari',
        'february': 'Februari',
        'march': 'Mars',
        'april': 'April',
        'may': 'Maj',
        'june': 'Juni',
        'july': 'Juli',
        'august': 'Augusti',
        'september': 'September',
        'october': 'Oktober',
        'november': 'November',
        'december': 'December',
        'subject_to_translation': 'Vissa delar kan vara föremål för översättning',
        'project_search_placeholder': 'Sök projekt (kod/namn)',
        'confirm_exit': 'Det finns osparade ändringar. Vill du ändå stänga?',
        'company': 'Företag',
        'select_company': 'Välj företag',
        'companies': 'Företag',
        'all_companies': 'Alla företag',
        'company_added': 'Företag tillagt',
        'company_updated': 'Företag uppdaterat',
        'company_deleted': 'Företag raderat',
        'company_search_placeholder': 'Sök företag...',
        'add_company': 'Lägg till företag',
        'company_name_placeholder': 'Företagsnamn',
        'company_has_projects': 'Det finns projekt som använder detta företag. Ta bort projekten först.',
        'search_company': 'Sök företag...',
        'search_project': 'Sök projekt...',
        'search_company_edit': 'Sök företag...',
        'search_project_edit': 'Sök projekt...'
      },
      'es': {
        'app-title': 'TimeBook Pro',
        'synchronized': 'Sincronizado',
        'syncing': 'Sincronizando...',
        'offline': 'Sin conexión',
        'sync_description': 'Sincronización en tiempo real - Acceso desde cualquier dispositivo',
        'login': 'Iniciar sesión',
        'signup': 'Crear cuenta',
        'email': 'Correo electrónico',
        'password': 'Contraseña',
        'forgot_password': '¿Olvidaste tu contraseña?',
        'first_name': 'Nombre',
        'last_name': 'Apellidos',
        'confirm_password': 'Confirmar contraseña',
        'register_hours': 'Registrar horas',
        'date': 'Fecha',
        'project': 'Proyecto',
        'select_project': 'Selecciona un proyecto',
        'start_time': 'Hora de inicio',
        'end_time': 'Hora de fin',
        'break_time': 'Pausa (minutos)',
        'notes': 'Notas',
        'coworkers': 'Compañeros',
        'coworkers_placeholder': 'Ana, Erik, etc.',
        'cancel': 'Cancelar',
        'save_record': 'Guardar registro',
        'records_history': 'Historial',
        'year': 'Año',
        'month': 'Mes',
        'week': 'Semana',
        'all_months': 'Todos los meses',
        'all_weeks': 'Todas las semanas',
        'all_projects': 'Todos los proyectos',
        'no_records_found': 'No se encontraron registros',
        'export': 'Exportar',
        'export_pdf': 'Exportar PDF',
        'export_word': 'Exportar Word',
        'user_info': 'Información del usuario',
        'edit_user': 'Editar usuario',
        'total_hours': 'Total de horas',
        'total_days': 'Total de días',
        'current_week_hours': 'Horas de esta semana',
        'current_month_hours': 'Horas de este mes',
        'visual_statistics': 'Estadísticas visuales',
        'hours_per_week': 'Horas por semana',
        'monthly': 'Mensual',
        'quarterly': 'Trimestral',
        'project_distribution': 'Distribución por proyecto',
        'hours_summary': 'Resumen de horas',
        'worked_hours': 'Horas trabajadas',
        'break': 'Pausa',
        'total': 'Total:',
        'project_management': 'Gestión de proyectos',
        'view_projects': 'Ver proyectos',
        'add_project': 'Añadir proyecto',
        'project_name': 'Nombre del proyecto',
        'project_code': 'Código del proyecto',
        'edit_profile': 'Editar perfil',
        'phone': 'Teléfono',
        'save': 'Guardar',
        'edit_record': 'Editar registro',
        'delete': 'Eliminar',
        'hours_report': 'Informe de horas',
        'hours_management_system': 'Sistema de registro de horas',
        'generation_date': 'Fecha de generación:',
        'period': 'Período:',
        'report_generated': 'Este informe fue generado automáticamente por TimeBook Pro',
        'all_rights_reserved': 'Todos los derechos reservados',
        'logout': 'Cerrar sesión',
        'break_0': '0 minutos',
        'break_30': 'Media hora',
        'break_60': '1 hora',
        'break_120': '2 horas',
        'load_more': 'Cargar más',
        'company_settings': 'Ajustes de la empresa',
        'company_name': 'Nombre de la empresa (opcional)',
        'company_address': 'Dirección',
        'postal_code': 'Código postal y ciudad',
        'org_number': 'Número de organización',
        'save_settings': 'Guardar configuración',
        'settings': 'Configuración',
        'start_date': 'Fecha de inicio',
        'end_date': 'Fecha de fin',
        'sort_by': 'Ordenar por',
        'order': 'Orden',
        'ascending': 'Ascendente',
        'descending': 'Descendente',
        'generate_report': 'Generar informe',
        'confirm_delete': '¿Seguro que quieres eliminar este registro?',
        'record_saved': 'Registro guardado',
        'record_updated': 'Registro actualizado',
        'record_deleted': 'Registro eliminado',
        'project_added': 'Proyecto añadido',
        'project_updated': 'Proyecto actualizado',
        'profile_updated': 'Perfil actualizado',
        'settings_updated': 'Configuración guardada',
        'required_fields': 'Por favor completa todos los campos obligatorios',
        'password_mismatch': 'Las contraseñas no coinciden',
        'save_error': 'Error al guardar: ',
        'update_error': 'Error al actualizar: ',
        'delete_error': 'Error al eliminar: ',
        'export_success': 'Exportación exitosa',
        'import_success': 'Importación exitosa',
        'import_error': 'Error al importar: ',
        'invalid_format': 'Formato no válido',
        'language_swedish': 'Svenska',
        'language_spanish': 'Español',
        'language_english': 'English',
        'language_russian': 'Русский',
        'language_polish': 'Polski',
        'language_thai': 'ไทย',
        'by_author': 'por Geomira',
        'print_report': 'Visa reporte',
        'current_month': 'Mes actual',
        'print': 'Visa',
        'january': 'Enero',
        'february': 'Febrero',
        'march': 'Marzo',
        'april': 'Abril',
        'may': 'Mayo',
        'june': 'Junio',
        'july': 'Julio',
        'august': 'Agosto',
        'september': 'Septiembre',
        'october': 'Octubre',
        'november': 'Noviembre',
        'december': 'Diciembre',
        'subject_to_translation': 'Algunas partes pueden estar sujetas a traducción',
        'project_search_placeholder': 'Buscar proyecto (código/nombre)',
        'confirm_exit': 'Hay cambios sin guardar. ¿Seguro que quieres cerrar?',
        'company': 'Empresa',
        'select_company': 'Selecciona empresa',
        'companies': 'Empresas',
        'all_companies': 'Todas las empresas',
        'company_added': 'Empresa agregada',
        'company_updated': 'Empresa actualizada',
        'company_deleted': 'Empresa eliminada',
        'company_search_placeholder': 'Buscar empresa...',
        'add_company': 'Agregar empresa',
        'company_name_placeholder': 'Nombre de la empresa',
        'company_has_projects': 'Hay proyectos que usan esta empresa. Elimina los proyectos primero.',
        'search_company': 'Buscar empresa...',
        'search_project': 'Buscar proyecto...',
        'search_company_edit': 'Buscar empresa...',
        'search_project_edit': 'Buscar proyecto...'
      },
      'en': {
        'app-title': 'TimeBook Pro',
        'synchronized': 'Synchronized',
        'syncing': 'Syncing...',
        'offline': 'Offline',
        'sync_description': 'Real-time synchronization - Access from any device',
        'login': 'Login',
        'signup': 'Sign up',
        'email': 'Email',
        'password': 'Password',
        'forgot_password': 'Forgot password?',
        'first_name': 'First name',
        'last_name': 'Last name',
        'confirm_password': 'Confirm password',
        'register_hours': 'Register hours',
        'date': 'Date',
        'project': 'Project',
        'select_project': 'Select a project',
        'start_time': 'Start time',
        'end_time': 'End time',
        'break_time': 'Break (minutes)',
        'notes': 'Notes',
        'coworkers': 'Coworkers',
        'coworkers_placeholder': 'Anna, Erik, etc.',
        'cancel': 'Cancel',
        'save_record': 'Save record',
        'records_history': 'History',
        'year': 'Year',
        'month': 'Month',
        'week': 'Week',
        'all_months': 'All months',
        'all_weeks': 'All weeks',
        'all_projects': 'All projects',
        'no_records_found': 'No records found',
        'export': 'Export',
        'export_pdf': 'Export PDF',
        'export_word': 'Export Word',
        'user_info': 'User information',
        'edit_user': 'Edit user',
        'total_hours': 'Total hours',
        'total_days': 'Total days',
        'current_week_hours': 'Current week hours',
        'current_month_hours': 'Current month hours',
        'visual_statistics': 'Visual statistics',
        'hours_per_week': 'Hours per week',
        'monthly': 'Monthly',
        'quarterly': 'Quarterly',
        'project_distribution': 'Project distribution',
        'hours_summary': 'Hours summary',
        'worked_hours': 'Worked hours',
        'break': 'Break',
        'total': 'Total:',
        'project_management': 'Project management',
        'view_projects': 'View projects',
        'add_project': 'Add project',
        'project_name': 'Project name',
        'project_code': 'Project code',
        'edit_profile': 'Edit profile',
        'phone': 'Phone',
        'save': 'Save',
        'edit_record': 'Edit record',
        'delete': 'Delete',
        'hours_report': 'Hours report',
        'hours_management_system': 'Hours management system',
        'generation_date': 'Generation date:',
        'period': 'Period:',
        'report_generated': 'This report was automatically generated by TimeBook Pro',
        'all_rights_reserved': 'All rights reserved',
        'logout': 'Logout',
        'break_0': '0 minutes',
        'break_30': 'Half hour',
        'break_60': '1 hour',
        'break_120': '2 hours',
        'load_more': 'Load more',
        'company_settings': 'Company settings',
        'company_name': 'Company name (optional)',
        'company_address': 'Address',
        'postal_code': 'Postal code and city',
        'org_number': 'Organization number',
        'save_settings': 'Save settings',
        'settings': 'Settings',
        'start_date': 'Start date',
        'end_date': 'End date',
        'sort_by': 'Sort by',
        'order': 'Order',
        'ascending': 'Ascending',
        'descending': 'Descending',
        'generate_report': 'Generate report',
        'confirm_delete': 'Are you sure you want to delete this record?',
        'record_saved': 'Record saved',
        'record_updated': 'Record updated',
        'record_deleted': 'Record deleted',
        'project_added': 'Project added',
        'project_updated': 'Project updated',
        'profile_updated': 'Profile updated',
        'settings_updated': 'Settings saved',
        'required_fields': 'Please fill in all required fields',
        'password_mismatch': 'Passwords do not match',
        'save_error': 'Error saving: ',
        'update_error': 'Error updating: ',
        'delete_error': 'Error deleting: ',
        'export_success': 'Export successful',
        'import_success': 'Import successful',
        'import_error': 'Error importing: ',
        'invalid_format': 'Invalid file format',
        'language_swedish': 'Svenska',
        'language_spanish': 'Español',
        'language_english': 'English',
        'language_russian': 'Русский',
        'language_polish': 'Polski',
        'language_thai': 'ไทย',
        'by_author': 'by Geomira',
        'print_report': 'View report',
        'current_month': 'Current month',
        'print': 'View',
        'january': 'January',
        'february': 'February',
        'march': 'March',
        'april': 'April',
        'may': 'May',
        'june': 'June',
        'july': 'July',
        'august': 'August',
        'september': 'September',
        'october': 'October',
        'november': 'November',
        'december': 'December',
        'subject_to_translation': 'Some parts may be subject to translation',
        'project_search_placeholder': 'Search project (code/name)',
        'confirm_exit': 'There are unsaved changes. Are you sure you want to close?',
        'company': 'Company',
        'select_company': 'Select company',
        'companies': 'Companies',
        'all_companies': 'All companies',
        'company_added': 'Company added',
        'company_updated': 'Company updated',
        'company_deleted': 'Company deleted',
        'company_search_placeholder': 'Search company...',
        'add_company': 'Add company',
        'company_name_placeholder': 'Company name',
        'company_has_projects': 'There are projects using this company. Delete the projects first.',
        'search_company': 'Search company...',
        'search_project': 'Search project...',
        'search_company_edit': 'Search company...',
        'search_project_edit': 'Search project...'
      },
      'ru': {
        'app-title': 'TimeBook Pro',
        'synchronized': 'Синхронизировано',
        'syncing': 'Синхронизация...',
        'offline': 'Офлайн',
        'sync_description': 'Синхронизация в реальном времени - Доступ с любого устройства',
        'login': 'Войти',
        'signup': 'Регистрация',
        'email': 'Эл. почта',
        'password': 'Пароль',
        'forgot_password': 'Забыли пароль?',
        'first_name': 'Имя',
        'last_name': 'Фамилия',
        'confirm_password': 'Подтвердите пароль',
        'register_hours': 'Учет часов',
        'date': 'Дата',
        'project': 'Проект',
        'select_project': 'Выберите проект',
        'start_time': 'Время начала',
        'end_time': 'Время окончания',
        'break_time': 'Перерыв (минуты)',
        'notes': 'Заметки',
        'coworkers': 'Коллеги',
        'coworkers_placeholder': 'Анна, Иван и т.д.',
        'cancel': 'Отмена',
        'save_record': 'Сохранить запись',
        'records_history': 'История',
        'year': 'Год',
        'month': 'Месяц',
        'week': 'Неделя',
        'all_months': 'Все месяцы',
        'all_weeks': 'Все недели',
        'all_projects': 'Все проекты',
        'no_records_found': 'Записи не найдены',
        'export': 'Экспорт',
        'export_pdf': 'Экспорт PDF',
        'export_word': 'Экспорт Word',
        'user_info': 'Информация о пользователе',
        'edit_user': 'Редактировать пользователя',
        'total_hours': 'Всего часов',
        'total_days': 'Всего дней',
        'current_week_hours': 'Часов на этой неделе',
        'current_month_hours': 'Часов в этом месяце',
        'visual_statistics': 'Визуальная статистика',
        'hours_per_week': 'Часов в неделю',
        'monthly': 'Ежемесячно',
        'quarterly': 'Ежеквартально',
        'project_distribution': 'Распределение по проектам',
        'hours_summary': 'Сводка часов',
        'worked_hours': 'Отработанные часы',
        'break': 'Перерыв',
        'total': 'Всего:',
        'project_management': 'Управление проектами',
        'view_projects': 'Просмотр проектов',
        'add_project': 'Добавить проект',
        'project_name': 'Название проекта',
        'project_code': 'Код проекта',
        'edit_profile': 'Редактировать профиль',
        'phone': 'Телефон',
        'save': 'Сохранить',
        'edit_record': 'Редактировать запись',
        'delete': 'Удалить',
        'hours_report': 'Отчет о часах',
        'hours_management_system': 'Система учета рабочего времени',
        'generation_date': 'Дата создания:',
        'period': 'Период:',
        'report_generated': 'Этот отчет был автоматически создан TimeBook Pro',
        'all_rights_reserved': 'Все права защищены',
        'logout': 'Выйти',
        'break_0': '0 минут',
        'break_30': 'Полчаса',
        'break_60': '1 час',
        'break_120': '2 часа',
        'load_more': 'Загрузить еще',
        'company_settings': 'Настройки компании',
        'company_name': 'Название компании (необязательно)',
        'company_address': 'Адрес',
        'postal_code': 'Почтовый индекс и город',
        'org_number': 'Регистрационный номер',
        'save_settings': 'Сохранить настройки',
        'settings': 'Настройки',
        'start_date': 'Дата начала',
        'end_date': 'Дата окончания',
        'sort_by': 'Сортировать по',
        'order': 'Порядок',
        'ascending': 'По возрастанию',
        'descending': 'По убыванию',
        'generate_report': 'Создать отчет',
        'confirm_delete': 'Вы уверены, что хотите удалить эту запись?',
        'record_saved': 'Запись сохранена',
        'record_updated': 'Запись обновлена',
        'record_deleted': 'Запись удалена',
        'project_added': 'Проект добавлен',
        'project_updated': 'Проект обновлен',
        'profile_updated': 'Профиль обновлен',
        'settings_updated': 'Настройки сохранены',
        'required_fields': 'Пожалуйста, заполните все обязательные поля',
        'password_mismatch': 'Пароли не совпадают',
        'save_error': 'Ошибка при сохранении: ',
        'update_error': 'Ошибка при обновлении: ',
        'delete_error': 'Ошибка при удалении: ',
        'export_success': 'Экспорт выполнен успешно',
        'import_success': 'Импорт выполнен успешно',
        'import_error': 'Ошибка при импорте: ',
        'invalid_format': 'Неверный формат файла',
        'language_swedish': 'Svenska',
        'language_spanish': 'Español',
        'language_english': 'English',
        'language_russian': 'Русский',
        'language_polish': 'Polski',
        'language_thai': 'ไทย',
        'by_author': 'от Geomira',
        'print_report': 'Показать отчет',
        'current_month': 'Текущий месяц',
        'print': 'Показать',
        'january': 'Январь',
        'february': 'Февраль',
        'march': 'Март',
        'april': 'Апрель',
        'may': 'Май',
        'june': 'Июнь',
        'july': 'Июль',
        'august': 'Август',
        'september': 'Сентябрь',
        'october': 'Октябрь',
        'november': 'Ноябрь',
        'december': 'Декабрь',
        'subject_to_translation': 'Некоторые части могут быть переведены',
        'project_search_placeholder': 'Поиск проекта (код/название)',
        'confirm_exit': 'Есть несохраненные изменения. Вы уверены, что хотите закрыть?',
        'company': 'Компания',
        'select_company': 'Выберите компанию',
        'companies': 'Компании',
        'all_companies': 'Все компании',
        'company_added': 'Компания добавлена',
        'company_updated': 'Компания обновлена',
        'company_deleted': 'Компания удалена',
        'company_search_placeholder': 'Поиск компании...',
        'add_company': 'Добавить компанию',
        'company_name_placeholder': 'Название компании',
        'company_has_projects': 'Есть проекты, использующие эту компанию. Сначала удалите проекты.',
        'search_company': 'Поиск компании...',
        'search_project': 'Поиск проекта...',
        'search_company_edit': 'Поиск компании...',
        'search_project_edit': 'Поиск проекта...'
      },
      'pl': {
        'app-title': 'TimeBook Pro',
        'synchronized': 'Zsynchronizowano',
        'syncing': 'Synchronizacja...',
        'offline': 'Offline',
        'sync_description': 'Synchronizacja w czasie rzeczywistym - Dostęp z dowolnego urządzenia',
        'login': 'Zaloguj się',
        'signup': 'Zarejestruj się',
        'email': 'E-mail',
        'password': 'Hasło',
        'forgot_password': 'Zapomniałeś hasła?',
        'first_name': 'Imię',
        'last_name': 'Nazwisko',
        'confirm_password': 'Potwierdź hasło',
        'register_hours': 'Rejestruj godziny',
        'date': 'Data',
        'project': 'Projekt',
        'select_project': 'Wybierz projekt',
        'start_time': 'Czas rozpoczęcia',
        'end_time': 'Czas zakończenia',
        'break_time': 'Przerwa (minuty)',
        'notes': 'Notatki',
        'coworkers': 'Współpracownicy',
        'coworkers_placeholder': 'Anna, Marek, itp.',
        'cancel': 'Anuluj',
        'save_record': 'Zapisz wpis',
        'records_history': 'Historia',
        'year': 'Rok',
        'month': 'Miesiąc',
        'week': 'Tydzień',
        'all_months': 'Wszystkie miesiące',
        'all_weeks': 'Wszystkie tygodnie',
        'all_projects': 'Wszystkie projekty',
        'no_records_found': 'Nie znaleziono wpisów',
        'export': 'Eksportuj',
        'export_pdf': 'Eksportuj PDF',
        'export_word': 'Eksportuj Word',
        'user_info': 'Informacje o użytkowniku',
        'edit_user': 'Edytuj użytkownika',
        'total_hours': 'Łącznie godzin',
        'total_days': 'Łącznie dni',
        'current_week_hours': 'Godziny w tym tygodniu',
        'current_month_hours': 'Godziny w tym miesiącu',
        'visual_statistics': 'Statystyki wizualne',
        'hours_per_week': 'Godzin na tydzień',
        'monthly': 'Miesięcznie',
        'quarterly': 'Kwartalnie',
        'project_distribution': 'Podział na projekty',
        'hours_summary': 'Podsumowanie godzin',
        'worked_hours': 'Przepracowane godziny',
        'break': 'Przerwa',
        'total': 'Razem:',
        'project_management': 'Zarządzanie projektami',
        'view_projects': 'Zobacz projekty',
        'add_project': 'Dodaj projekt',
        'project_name': 'Nazwa projektu',
        'project_code': 'Kod projektu',
        'edit_profile': 'Edytuj profil',
        'phone': 'Telefon',
        'save': 'Zapisz',
        'edit_record': 'Edytuj wpis',
        'delete': 'Usuń',
        'hours_report': 'Raport godzin',
        'hours_management_system': 'System rejestracji czasu pracy',
        'generation_date': 'Data wygenerowania:',
        'period': 'Okres:',
        'report_generated': 'Ten raport został automatycznie wygenerowany przez TimeBook Pro',
        'all_rights_reserved': 'Wszelkie prawa zastrzeżone',
        'logout': 'Wyloguj się',
        'break_0': '0 minut',
        'break_30': 'Pół godziny',
        'break_60': '1 godzina',
        'break_120': '2 godziny',
        'load_more': 'Wczytaj więcej',
        'company_settings': 'Ustawienia firmy',
        'company_name': 'Nazwa firmy (opcjonalnie)',
        'company_address': 'Adres',
        'postal_code': 'Kod pocztowy i miasto',
        'org_number': 'Numer organizacyjny',
        'save_settings': 'Zapisz ustawienia',
        'settings': 'Ustawienia',
        'start_date': 'Data początkowa',
        'end_date': 'Data końcowa',
        'sort_by': 'Sortuj według',
        'order': 'Kolejność',
        'ascending': 'Rosnąco',
        'descending': 'Malejąco',
        'generate_report': 'Generuj raport',
        'confirm_delete': 'Czy na pewno chcesz usunąć ten wpis?',
        'record_saved': 'Wpis zapisany',
        'record_updated': 'Wpis zaktualizowany',
        'record_deleted': 'Wpis usunięty',
        'project_added': 'Projekt dodany',
        'project_updated': 'Projekt zaktualizowany',
        'profile_updated': 'Profil zaktualizowany',
        'settings_updated': 'Ustawienia zapisane',
        'required_fields': 'Proszę wypełnić wszystkie wymagane pola',
        'password_mismatch': 'Hasła nie są zgodne',
        'save_error': 'Błąd podczas zapisywania: ',
        'update_error': 'Błąd podczas aktualizacji: ',
        'delete_error': 'Błąd podczas usuwania: ',
        'export_success': 'Eksport zakończony sukcesem',
        'import_success': 'Import zakończony sukcesem',
        'import_error': 'Błąd podczas importu: ',
        'invalid_format': 'Nieprawidłowy format pliku',
        'language_swedish': 'Svenska',
        'language_spanish': 'Español',
        'language_english': 'English',
        'language_russian': 'Русский',
        'language_polish': 'Polski',
        'language_thai': 'ไทย',
        'by_author': 'autorstwa Geomira',
        'print_report': 'Pokaż raport',
        'current_month': 'Bieżący miesiąc',
        'print': 'Pokaż',
        'january': 'Styczeń',
        'february': 'Luty',
        'march': 'Marzec',
        'april': 'Kwiecień',
        'may': 'Maj',
        'june': 'Czerwiec',
        'july': 'Lipiec',
        'august': 'Sierpień',
        'september': 'Wrzesień',
        'october': 'Październik',
        'november': 'Listopad',
        'december': 'Grudzień',
        'subject_to_translation': 'Niektóre części mogą podlegać tłumaczeniu',
        'project_search_placeholder': 'Szukaj projektu (kod/nazwa)',
        'confirm_exit': 'Masz niezapisane zmiany. Czy na pewno chcesz zamknąć?',
        'company': 'Firma',
        'select_company': 'Wybierz firmę',
        'companies': 'Firmy',
        'all_companies': 'Wszystkie firmy',
        'company_added': 'Firma dodana',
        'company_updated': 'Firma zaktualizowana',
        'company_deleted': 'Firma usunięta',
        'company_search_placeholder': 'Szukaj firmy...',
        'add_company': 'Dodaj firmę',
        'company_name_placeholder': 'Nazwa firmy',
        'company_has_projects': 'Istnieją projekty korzystające z tej firmy. Najpierw usuń projekty.',
        'search_company': 'Szukaj firmy...',
        'search_project': 'Szukaj projektu...',
        'search_company_edit': 'Szukaj firmy...',
        'search_project_edit': 'Szukaj projektu...'
      },
      'th': {
        'app-title': 'TimeBook Pro',
        'synchronized': 'ซิงค์แล้ว',
        'syncing': 'กำลังซิงค์...',
        'offline': 'ออฟไลน์',
        'sync_description': 'การซิงค์แบบเรียลไทม์ - เข้าถึงจากอุปกรณ์ใดก็ได้',
        'login': 'เข้าสู่ระบบ',
        'signup': 'สมัครสมาชิก',
        'email': 'อีเมล',
        'password': 'รหัสผ่าน',
        'forgot_password': 'ลืมรหัสผ่าน?',
        'first_name': 'ชื่อ',
        'last_name': 'นามสกุล',
        'confirm_password': 'ยืนยันรหัสผ่าน',
        'register_hours': 'บันทึกชั่วโมงทำงาน',
        'date': 'วันที่',
        'project': 'โครงการ',
        'select_project': 'เลือกโครงการ',
        'start_time': 'เวลาเริ่ม',
        'end_time': 'เวลาสิ้นสุด',
        'break_time': 'พัก (นาที)',
        'notes': 'บันทึก',
        'coworkers': 'เพื่อนร่วมงาน',
        'coworkers_placeholder': 'อันนา, เอริค ฯลฯ',
        'cancel': 'ยกเลิก',
        'save_record': 'บันทึกข้อมูล',
        'records_history': 'ประวัติ',
        'year': 'ปี',
        'month': 'เดือน',
        'week': 'สัปดาห์',
        'all_months': 'ทุกเดือน',
        'all_weeks': 'ทุกสัปดาห์',
        'all_projects': 'ทุกโครงการ',
        'no_records_found': 'ไม่พบข้อมูล',
        'export': 'ส่งออก',
        'export_pdf': 'ส่งออก PDF',
        'export_word': 'ส่งออก Word',
        'user_info': 'ข้อมูลผู้ใช้',
        'edit_user': 'แก้ไขผู้ใช้',
        'total_hours': 'ชั่วโมงทั้งหมด',
        'total_days': 'วันทั้งหมด',
        'current_week_hours': 'ชั่วโมงสัปดาห์นี้',
        'current_month_hours': 'ชั่วโมงเดือนนี้',
        'visual_statistics': 'สถิติภาพ',
        'hours_per_week': 'ชั่วโมงต่อสัปดาห์',
        'monthly': 'รายเดือน',
        'quarterly': 'รายไตรมาส',
        'project_distribution': 'การกระจายโครงการ',
        'hours_summary': 'สรุปชั่วโมง',
        'worked_hours': 'ชั่วโมงทำงาน',
        'break': 'พัก',
        'total': 'รวม:',
        'project_management': 'การจัดการโครงการ',
        'view_projects': 'ดูโครงการ',
        'add_project': 'เพิ่มโครงการ',
        'project_name': 'ชื่อโครงการ',
        'project_code': 'รหัสโครงการ',
        'edit_profile': 'แก้ไขโปรไฟล์',
        'phone': 'โทรศัพท์',
        'save': 'บันทึก',
        'edit_record': 'แก้ไขข้อมูล',
        'delete': 'ลบ',
        'hours_report': 'รายงานชั่วโมง',
        'hours_management_system': 'ระบบบันทึกชั่วโมงทำงาน',
        'generation_date': 'วันที่สร้าง:',
        'period': 'ช่วงเวลา:',
        'report_generated': 'รายงานนี้ถูกสร้างโดยอัตโนมัติจาก TimeBook Pro',
        'all_rights_reserved': 'สงวนลิขสิทธิ์',
        'logout': 'ออกจากระบบ',
        'break_0': '0 นาที',
        'break_30': 'ครึ่งชั่วโมง',
        'break_60': '1 ชั่วโมง',
        'break_120': '2 ชั่วโมง',
        'load_more': 'โหลดเพิ่มเติม',
        'company_settings': 'ตั้งค่าบริษัท',
        'company_name': 'ชื่อบริษัท (ไม่บังคับ)',
        'company_address': 'ที่อยู่',
        'postal_code': 'รหัสไปรษณีย์และเมือง',
        'org_number': 'เลขทะเบียนบริษัท',
        'save_settings': 'บันทึกการตั้งค่า',
        'settings': 'ตั้งค่า',
        'start_date': 'วันที่เริ่มต้น',
        'end_date': 'วันที่สิ้นสุด',
        'sort_by': 'เรียงตาม',
        'order': 'ลำดับ',
        'ascending': 'น้อยไปมาก',
        'descending': 'มากไปน้อย',
        'generate_report': 'สร้างรายงาน',
        'confirm_delete': 'คุณแน่ใจหรือไม่ว่าต้องการลบข้อมูลนี้?',
        'record_saved': 'บันทึกข้อมูลเรียบร้อย',
        'record_updated': 'อัปเดตข้อมูลเรียบร้อย',
        'record_deleted': 'ลบข้อมูลเรียบร้อย',
        'project_added': 'เพิ่มโครงการเรียบร้อย',
        'project_updated': 'อัปเดตโครงการเรียบร้อย',
        'profile_updated': 'อัปเดตโปรไฟล์เรียบร้อย',
        'settings_updated': 'บันทึกการตั้งค่าเรียบร้อย',
        'required_fields': 'กรุณากรอกข้อมูลในช่องที่จำเป็นทั้งหมด',
        'password_mismatch': 'รหัสผ่านไม่ตรงกัน',
        'save_error': 'เกิดข้อผิดพลาดในการบันทึก: ',
        'update_error': 'เกิดข้อผิดพลาดในการอัปเดต: ',
        'delete_error': 'เกิดข้อผิดพลาดในการลบ: ',
        'export_success': 'ส่งออกสำเร็จ',
        'import_success': 'นำเข้าสำเร็จ',
        'import_error': 'เกิดข้อผิดพลาดในการนำเข้า: ',
        'invalid_format': 'รูปแบบไฟล์ไม่ถูกต้อง',
        'language_swedish': 'Svenska',
        'language_spanish': 'Español',
        'language_english': 'English',
        'language_russian': 'Русский',
        'language_polish': 'Polski',
        'language_thai': 'ไทย',
        'by_author': 'โดย Geomira',
        'print_report': 'แสดงรายงาน',
        'current_month': 'เดือนปัจจุบัน',
        'print': 'แสดง',
        'january': 'มกราคม',
        'february': 'กุมภาพันธ์',
        'march': 'มีนาคม',
        'april': 'เมษายน',
        'may': 'พฤษภาคม',
        'june': 'มิถุนายน',
        'july': 'กรกฎาคม',
        'august': 'สิงหาคม',
        'september': 'กันยายน',
        'october': 'ตุลาคม',
        'november': 'พฤศจิกายน',
        'december': 'ธันวาคม',
        'subject_to_translation': 'บางส่วนอาจมีการแปลเพิ่มเติม',
        'project_search_placeholder': 'ค้นหาโครงการ (รหัส/ชื่อ)',
        'confirm_exit': 'คุณมีการเปลี่ยนแปลงที่ยังไม่ได้บันทึก แน่ใจหรือไม่ว่าต้องการปิด?',
        'company': 'บริษัท',
        'select_company': 'เลือกบริษัท',
        'companies': 'บริษัท',
        'all_companies': 'ทุกบริษัท',
        'company_added': 'เพิ่มบริษัทเรียบร้อย',
        'company_updated': 'อัปเดตบริษัทเรียบร้อย',
        'company_deleted': 'ลบบริษัทเรียบร้อย',
        'company_search_placeholder': 'ค้นหาบริษัท...',
        'add_company': 'เพิ่มบริษัท',
        'company_name_placeholder': 'ชื่อบริษัท',
        'company_has_projects': 'มีโครงการที่ใช้บริษัทนี้อยู่ กรุณาลบโครงการก่อน',
        'search_company': 'ค้นหาบริษัท...',
        'search_project': 'ค้นหาโครงการ...',
        'search_company_edit': 'ค้นหาบริษัท...',
        'search_project_edit': 'ค้นหาโครงการ...'
      }
    };
    
    const langMap = { sv: "sv", en: "en", es: "es", ru: "ru", pl: "pl", th: "th" };
    
    document.addEventListener('DOMContentLoaded', () => {
      initApp();
      setupEventListeners();
      setupConnectionMonitoring();
      loadLanguagePreference();
      document.getElementById("current-year").textContent = new Date().getFullYear();
    });
    
    function loadLanguagePreference() {
      const savedLang = localStorage.getItem('language') || 'sv';
      state.currentLanguage = ['es', 'en', 'sv', 'ru', 'pl', 'th'].includes(savedLang) ? savedLang : 'sv';
      changeLanguage(state.currentLanguage);
    }
    
    function changeLanguage(lang) {
      state.currentLanguage = lang;
      if (window.TimeValidation) setTimeout(window.TimeValidation.renderBanner, 0);
      localStorage.setItem('language', lang);
      document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
          if (el.tagName.toLowerCase() === 'option') {
            el.textContent = translations[lang][key];
          } else {
            el.textContent = translations[lang][key];
          }
        }
      });
      document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (translations[lang] && translations[lang][key]) {
          el.placeholder = translations[lang][key];
        }
      });
      const currentLangEl = document.getElementById('current-language');
      const currentFlagEl = document.getElementById('current-flag');
      if (currentLangEl) currentLangEl.textContent = lang.toUpperCase();
      if (currentFlagEl) currentFlagEl.className = `language-flag flag-${lang}`;
      if (typeof loadCompanies === 'function') loadCompanies();
      if (typeof loadProjects === 'function') loadProjects();
      if (state.weeklyChart) { state.weeklyChart.destroy(); initWeeklyChart(); }
      if (state.projectChart) { state.projectChart.destroy(); initProjectChart(); }
      const newLang = langMap[lang] || "sv";
      document.querySelectorAll("textarea").forEach(el => {
        el.setAttribute("lang", newLang);
        el.setAttribute("spellcheck", "true");
      });
    }
    
    function initApp() {
      auth.onAuthStateChanged(user => {
        if (user) {
          state.user = { uid: user.uid, email: user.email, displayName: user.displayName, phone: user.phoneNumber };
          showApp();
          loadUserProfile();
          loadCompanySettings();
          setupRealtimeListeners();
        } else {
          showAuthScreen();
        }
      });
    }
    
    function setupEventListeners() {
      document.querySelectorAll('[data-lang]').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          changeLanguage(btn.getAttribute('data-lang'));
        });
      });
      
      document.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          document.querySelectorAll('.auth-form').forEach(form => form.classList.remove('active'));
          document.getElementById(`${tab.dataset.tab}-form`).classList.add('active');
        });
      });
      
      document.getElementById('login-form').addEventListener('submit', handleLogin);
      document.getElementById('signup-form').addEventListener('submit', handleSignup);
      document.getElementById('logout-btn').addEventListener('click', handleLogout);
      document.getElementById('settings-btn').addEventListener('click', toggleSettingsPanel);
      document.getElementById('edit-user-btn').addEventListener('click', openEditUserModal);
      document.getElementById('edit-profile-btn').addEventListener('click', openEditUserModal);
      document.getElementById('user-menu-btn').addEventListener('click', toggleUserDropdown);
      document.getElementById('time-entry-form').addEventListener('submit', handleTimeEntrySubmit);
      document.getElementById('reset-form').addEventListener('click', resetTimeEntryForm);
      document.getElementById('entry-date').addEventListener('change', suggestTimesByDay);
      
      // Company search
      const companySearch = document.getElementById('company-search');
      const companyDropdown = document.getElementById('company-dropdown');
      const clearCompanySearch = document.getElementById('clear-company-search');
      
      if (companySearch) {
        companySearch.addEventListener('focus', () => {
          filterCompanyDropdown(companyDropdown, state.companies, companySearch, 'selected-company-id', loadProjectsForCompany);
          companyDropdown.classList.remove('hidden');
        });
        
        companySearch.addEventListener('input', () => {
          filterCompanyDropdown(companyDropdown, state.companies, companySearch, 'selected-company-id', loadProjectsForCompany);
          companyDropdown.classList.remove('hidden');
          if (companySearch.value) {
            clearCompanySearch.classList.remove('hidden');
          } else {
            clearCompanySearch.classList.add('hidden');
          }
        });
        
        clearCompanySearch.addEventListener('click', () => {
          companySearch.value = '';
          document.getElementById('selected-company-id').value = '';
          clearCompanySearch.classList.add('hidden');
          filterCompanyDropdown(companyDropdown, state.companies, companySearch, 'selected-company-id', loadProjectsForCompany);
          loadProjectsForCompany('');
        });
        
        document.addEventListener('click', (e) => {
          if (!companySearch.contains(e.target) && !companyDropdown.contains(e.target)) {
            companyDropdown.classList.add('hidden');
          }
        });
      }
      
      // Project search
      const projectSearch = document.getElementById('project-search');
      const projectDropdown = document.getElementById('project-dropdown');
      const clearProjectSearch = document.getElementById('clear-project-search');
      
      if (projectSearch) {
        projectSearch.addEventListener('focus', () => {
          const companyId = document.getElementById('selected-company-id').value;
          if (companyId) {
            filterProjectDropdown(projectDropdown, state.projects, companyId, projectSearch, 'selected-project-id');
            projectDropdown.classList.remove('hidden');
          }
        });
        
        projectSearch.addEventListener('input', () => {
          const companyId = document.getElementById('selected-company-id').value;
          if (companyId) {
            filterProjectDropdown(projectDropdown, state.projects, companyId, projectSearch, 'selected-project-id');
            projectDropdown.classList.remove('hidden');
            if (projectSearch.value) {
              clearProjectSearch.classList.remove('hidden');
            } else {
              clearProjectSearch.classList.add('hidden');
            }
          }
        });
        
        clearProjectSearch.addEventListener('click', () => {
          projectSearch.value = '';
          document.getElementById('selected-project-id').value = '';
          clearProjectSearch.classList.add('hidden');
          const companyId = document.getElementById('selected-company-id').value;
          if (companyId) {
            filterProjectDropdown(projectDropdown, state.projects, companyId, projectSearch, 'selected-project-id');
          }
        });
        
        document.addEventListener('click', (e) => {
          if (!projectSearch.contains(e.target) && !projectDropdown.contains(e.target)) {
            projectDropdown.classList.add('hidden');
          }
        });
      }
      
      // Edit company search
      const editCompanySearch = document.getElementById('edit-company-search');
      const editCompanyDropdown = document.getElementById('edit-company-dropdown');
      const editClearCompanySearch = document.getElementById('edit-clear-company-search');
      
      if (editCompanySearch) {
        editCompanySearch.addEventListener('focus', () => {
          filterCompanyDropdown(editCompanyDropdown, state.companies, editCompanySearch, 'edit-selected-company-id', loadEditProjectsForCompany);
          editCompanyDropdown.classList.remove('hidden');
        });
        
        editCompanySearch.addEventListener('input', () => {
          filterCompanyDropdown(editCompanyDropdown, state.companies, editCompanySearch, 'edit-selected-company-id', loadEditProjectsForCompany);
          editCompanyDropdown.classList.remove('hidden');
          if (editCompanySearch.value) {
            editClearCompanySearch.classList.remove('hidden');
          } else {
            editClearCompanySearch.classList.add('hidden');
          }
        });
        
        editClearCompanySearch.addEventListener('click', () => {
          editCompanySearch.value = '';
          document.getElementById('edit-selected-company-id').value = '';
          editClearCompanySearch.classList.add('hidden');
          filterCompanyDropdown(editCompanyDropdown, state.companies, editCompanySearch, 'edit-selected-company-id', loadEditProjectsForCompany);
          loadEditProjectsForCompany('');
        });
        
        document.addEventListener('click', (e) => {
          if (!editCompanySearch.contains(e.target) && !editCompanyDropdown.contains(e.target)) {
            editCompanyDropdown.classList.add('hidden');
          }
        });
      }
      
      // Edit project search
      const editProjectSearch = document.getElementById('edit-project-search');
      const editProjectDropdown = document.getElementById('edit-project-dropdown');
      const editClearProjectSearch = document.getElementById('edit-clear-project-search');
      
      if (editProjectSearch) {
        editProjectSearch.addEventListener('focus', () => {
          const companyId = document.getElementById('edit-selected-company-id').value;
          if (companyId) {
            filterProjectDropdown(editProjectDropdown, state.projects, companyId, editProjectSearch, 'edit-selected-project-id');
            editProjectDropdown.classList.remove('hidden');
          }
        });
        
        editProjectSearch.addEventListener('input', () => {
          const companyId = document.getElementById('edit-selected-company-id').value;
          if (companyId) {
            filterProjectDropdown(editProjectDropdown, state.projects, companyId, editProjectSearch, 'edit-selected-project-id');
            editProjectDropdown.classList.remove('hidden');
            if (editProjectSearch.value) {
              editClearProjectSearch.classList.remove('hidden');
            } else {
              editClearProjectSearch.classList.add('hidden');
            }
          }
        });
        
        editClearProjectSearch.addEventListener('click', () => {
          editProjectSearch.value = '';
          document.getElementById('edit-selected-project-id').value = '';
          editClearProjectSearch.classList.add('hidden');
          const companyId = document.getElementById('edit-selected-company-id').value;
          if (companyId) {
            filterProjectDropdown(editProjectDropdown, state.projects, companyId, editProjectSearch, 'edit-selected-project-id');
          }
        });
        
        document.addEventListener('click', (e) => {
          if (!editProjectSearch.contains(e.target) && !editProjectDropdown.contains(e.target)) {
            editProjectDropdown.classList.add('hidden');
          }
        });
      }
      
      document.getElementById('toggle-records').addEventListener('click', toggleRecordsVisibility);
      document.getElementById('year-filter').addEventListener('change', filterRecords);
      document.getElementById('month-filter').addEventListener('change', filterRecords);
      document.getElementById('company-filter').addEventListener('change', filterRecords);
      document.getElementById('project-filter').addEventListener('change', filterRecords);
      document.getElementById('load-more-btn').addEventListener('click', loadMoreRecords);
      document.getElementById('manage-projects').addEventListener('click', openProjectModal);
      document.getElementById('close-project-modal').addEventListener('click', () => closeProjectModal(true));
      document.getElementById('projects-tab').addEventListener('click', switchToProjectsTab);
      document.getElementById('add-project-tab').addEventListener('click', switchToAddProjectTab);
      document.getElementById('companies-tab').addEventListener('click', switchToCompaniesTab);
      document.getElementById('add-project-form').addEventListener('submit', handleAddProject);
      document.getElementById('cancel-add-project').addEventListener('click', () => {
        if (state.projectFormDirty && !confirm(translations[state.currentLanguage]['confirm_exit'])) return;
        resetProjectForm();
        switchToProjectsTab();
      });
      document.getElementById('new-project-name').addEventListener('input', () => state.projectFormDirty = true);
      document.getElementById('new-project-code').addEventListener('input', () => state.projectFormDirty = true);
      document.getElementById('new-project-company').addEventListener('change', () => state.projectFormDirty = true);
      document.getElementById('projects-list-search').addEventListener('input', filterProjectsList);
      document.getElementById('add-company-quick').addEventListener('click', showQuickCompanyForm);
      document.getElementById('save-quick-company').addEventListener('click', saveQuickCompany);
      document.getElementById('cancel-quick-company').addEventListener('click', hideQuickCompanyForm);
      document.getElementById('companies-list-search').addEventListener('input', filterCompaniesList);
      document.getElementById('close-edit-user-modal').addEventListener('click', closeEditUserModal);
      document.getElementById('cancel-edit-user').addEventListener('click', closeEditUserModal);
      document.getElementById('edit-user-form').addEventListener('submit', handleEditUser);
      document.getElementById('close-edit-record-modal').addEventListener('click', closeEditRecordModal);
      document.getElementById('cancel-edit-record').addEventListener('click', closeEditRecordModal);
      document.getElementById('edit-record-form').addEventListener('submit', handleEditRecord);
      document.getElementById('delete-record').addEventListener('click', handleDeleteRecord);
      document.getElementById('export-pdf-btn').addEventListener('click', () => openExportModal('pdf'));
      document.getElementById('export-word-btn').addEventListener('click', () => openExportModal('word'));
      document.getElementById('close-export-modal').addEventListener('click', closeExportModal);
      document.getElementById('cancel-export').addEventListener('click', closeExportModal);
      document.getElementById('export-form').addEventListener('submit', handleExport);
      document.getElementById('print-report-btn').addEventListener('click', openPrintModal);
      document.getElementById('close-print-modal').addEventListener('click', closePrintModal);
      document.getElementById('cancel-print').addEventListener('click', closePrintModal);
      document.getElementById('print-form').addEventListener('submit', handlePrint);
      document.getElementById('print-current-month').addEventListener('change', togglePrintDateFilters);
      document.getElementById('company-settings-form').addEventListener('submit', handleCompanySettings);
      document.getElementById('toggle-summary').addEventListener('click', toggleSummaryVisibility);
      document.querySelectorAll('.view-toggle').forEach(btn => {
        btn.addEventListener('click', toggleChartView);
      });
      
      
      window.addEventListener('click', (e) => {
        const modal = document.getElementById('project-modal');
        if (e.target === modal) {
          closeProjectModal(true);
        }
      });
      
      window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && !document.getElementById('project-modal').classList.contains('hidden')) {
          closeProjectModal(true);
        }
      });
    }
    
    function filterCompanyDropdown(dropdown, companies, searchInput, hiddenId, callback) {
      if (!dropdown) return;
      const searchTerm = searchInput.value.toLowerCase();
      dropdown.innerHTML = '';
      
      const filtered = Object.entries(companies).filter(([id, company]) => 
        company.name.toLowerCase().includes(searchTerm)
      );
      
      if (filtered.length === 0) {
        dropdown.innerHTML = '<div class="p-2 text-gray-500">Inga företag hittades</div>';
      } else {
        filtered.forEach(([id, company]) => {
          const div = document.createElement('div');
          div.textContent = company.name;
          div.dataset.id = id;
          div.addEventListener('click', () => {
            searchInput.value = company.name;
            document.getElementById(hiddenId).value = id;
            dropdown.classList.add('hidden');
            if (callback) callback(id);
          });
          dropdown.appendChild(div);
        });
      }
    }
    
    function filterProjectDropdown(dropdown, projects, companyId, searchInput, hiddenId) {
      if (!dropdown) return;
      const searchTerm = searchInput.value.toLowerCase();
      dropdown.innerHTML = '';
      
      const filtered = Object.entries(projects).filter(([id, project]) => 
        project.companyId === companyId && 
        (project.name.toLowerCase().includes(searchTerm) || project.code.toLowerCase().includes(searchTerm))
      );
      
      if (filtered.length === 0) {
        dropdown.innerHTML = '<div class="p-2 text-gray-500">Inga projekt hittades</div>';
      } else {
        filtered.forEach(([id, project]) => {
          const div = document.createElement('div');
          div.textContent = `${project.code} - ${project.name}`;
          div.dataset.id = id;
          div.addEventListener('click', () => {
            searchInput.value = `${project.code} - ${project.name}`;
            document.getElementById(hiddenId).value = id;
            dropdown.classList.add('hidden');
          });
          dropdown.appendChild(div);
        });
      }
    }
    
    function loadProjectsForCompany(companyId) {
      const projectSearch = document.getElementById('project-search');
      const projectDropdown = document.getElementById('project-dropdown');
      const hiddenProjectId = document.getElementById('selected-project-id');
      
      if (!companyId) {
        if (projectSearch) {
          projectSearch.disabled = true;
          projectSearch.value = '';
        }
        if (hiddenProjectId) hiddenProjectId.value = '';
        return;
      }
      
      if (projectSearch) {
        projectSearch.disabled = false;
        filterProjectDropdown(projectDropdown, state.projects, companyId, projectSearch, 'selected-project-id');
      }
    }
    
    function loadEditProjectsForCompany(companyId) {
      const projectSearch = document.getElementById('edit-project-search');
      const projectDropdown = document.getElementById('edit-project-dropdown');
      const hiddenProjectId = document.getElementById('edit-selected-project-id');
      
      if (!companyId) {
        if (projectSearch) {
          projectSearch.disabled = true;
          projectSearch.value = '';
        }
        if (hiddenProjectId) hiddenProjectId.value = '';
        return;
      }
      
      if (projectSearch) {
        projectSearch.disabled = false;
        filterProjectDropdown(projectDropdown, state.projects, companyId, projectSearch, 'edit-selected-project-id');
      }
    }
    
    function resetProjectForm() {
      document.getElementById('new-project-name').value = '';
      document.getElementById('new-project-code').value = '';
      document.getElementById('new-project-company').value = '';
      state.editingProjectId = null;
      state.projectFormDirty = false;
    }
    
    function closeProjectModal(checkDirty = true) {
      if (checkDirty && (state.projectFormDirty || state.companyFormDirty)) {
        if (!confirm(translations[state.currentLanguage]['confirm_exit'])) return;
      }
      document.getElementById('project-modal').classList.add('hidden');
      document.getElementById('project-modal').classList.remove('flex');
      resetProjectForm();
      hideQuickCompanyForm();
      switchToProjectsTab();
    }
    
    function filterProjectsList() {
      const searchTerm = document.getElementById('projects-list-search').value.toLowerCase();
      const container = document.getElementById('projects-list');
      const items = container.querySelectorAll('.project-item');
      items.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    }
    
    function filterCompaniesList() {
      const searchTerm = document.getElementById('companies-list-search').value.toLowerCase();
      const container = document.getElementById('companies-list');
      const items = container.querySelectorAll('.company-item');
      items.forEach(item => {
        const text = item.textContent.toLowerCase();
        if (text.includes(searchTerm)) {
          item.style.display = 'flex';
        } else {
          item.style.display = 'none';
        }
      });
    }
    
    function showQuickCompanyForm() {
      document.getElementById('quick-company-form').classList.remove('hidden');
      document.getElementById('quick-company-name').focus();
    }
    
    function hideQuickCompanyForm() {
      document.getElementById('quick-company-form').classList.add('hidden');
      document.getElementById('quick-company-name').value = '';
      state.editingCompanyId = null;
      state.companyFormDirty = false;
    }
    
    function saveQuickCompany() {
      const name = document.getElementById('quick-company-name').value.trim();
      if (!name) {
        alert(translations[state.currentLanguage]['required_fields']);
        return;
      }
      if (state.editingCompanyId) {
        trackSync(database.ref(`users/${state.user.uid}/companies/${state.editingCompanyId}`).update({ name }))
          .then(() => {
            hideQuickCompanyForm();
            loadCompanies();
            showAlert(translations[state.currentLanguage]['company_updated'], 'success');
          })
          .catch(error => {
            showAlert(translations[state.currentLanguage]['update_error'] + error.message, 'error');
          });
      } else {
        const companyId = uuid.v4();
        const newCompany = { name };
        trackSync(database.ref(`users/${state.user.uid}/companies/${companyId}`).set(newCompany))
          .then(() => {
            hideQuickCompanyForm();
            loadCompanies();
            document.getElementById('new-project-company').value = companyId;
            showAlert(translations[state.currentLanguage]['company_added'], 'success');
          })
          .catch(error => {
            showAlert(translations[state.currentLanguage]['save_error'] + error.message, 'error');
          });
      }
    }
    
    function setupRealtimeListeners() {
      if (!state.user) return;
      const userId = state.user.uid;
      
      database.ref(`users/${userId}/companies`).on('value', (snapshot) => {
        state.companies = snapshot.val() || {};
        loadCompanies();
        updateStatistics();
        markDataLoaded();
      });
      
      database.ref(`users/${userId}/projects`).on('value', (snapshot) => {
        state.projects = snapshot.val() || {};
        loadProjects();
        updateStatistics();
        initCharts();
        markDataLoaded();
      });
      
      database.ref(`users/${userId}/records`).on('value', (snapshot) => {
        state.records = snapshot.val() || {};
        loadRecords();
        if (window.TimeValidation) window.TimeValidation.renderBanner();
        updateStatistics();
        initCharts();
        markDataLoaded();
      });
      
      database.ref(`users/${userId}/companySettings`).on('value', (snapshot) => {
        state.companySettings = snapshot.val() || {};
        updateCompanySettingsDisplay();
      });
      
      database.ref('.info/connected').on('value', (snapshot) => {
        state.isOnline = snapshot.val() === true;
        updateConnectionStatus();
      });
    }
    
    // Statusen visar det verkliga läget: offline, väntar på servern eller allt sparat.
    let pendingWrites = 0;
    let dataLoaded = false;
    
    function updateConnectionStatus() {
      const indicator = document.getElementById('sync-indicator');
      if (!indicator) return;
      let status = 'synced';
      let textKey = 'synchronized';
      if (!state.isOnline) {
        status = textKey = 'offline';
      } else if (pendingWrites > 0 || !dataLoaded) {
        status = textKey = 'syncing';
      }
      indicator.className = 'sync-indicator ' + status;
      indicator.innerHTML = '<div class="dot"></div><span>' + translations[state.currentLanguage][textKey] + '</span>';
    }
    
    function markDataLoaded() {
      dataLoaded = true;
      updateConnectionStatus();
    }
    
    // Håller "Synkroniserar..." kvar tills servern har bekräftat (eller nekat) skrivningen.
    function trackSync(promise) {
      pendingWrites++;
      updateConnectionStatus();
      const done = () => {
        pendingWrites--;
        updateConnectionStatus();
      };
      promise.then(done, done);
      return promise;
    }
    
    function setupConnectionMonitoring() {
      window.addEventListener('online', () => {
        state.isOnline = true;
        updateConnectionStatus();
      });
      window.addEventListener('offline', () => {
        state.isOnline = false;
        updateConnectionStatus();
      });
    }
    
    function handleLogin(e) {
      e.preventDefault();
      showLoading(true);
      const email = document.getElementById('login-email').value;
      const password = document.getElementById('login-password').value;
      auth.signInWithEmailAndPassword(email, password)
        .then((userCredential) => {
          state.user = {
            uid: userCredential.user.uid,
            email: userCredential.user.email,
            displayName: userCredential.user.displayName,
            phone: userCredential.user.phoneNumber
          };
          showApp();
          loadUserProfile();
          loadCompanySettings();
          setupRealtimeListeners();
          showLoading(false);
        })
        .catch((error) => {
          showLoading(false);
          showAuthAlert(error.message, 'error');
        });
    }
    
    function handleSignup(e) {
      e.preventDefault();
      showLoading(true);
      const firstName = document.getElementById('signup-first-name').value;
      const lastName = document.getElementById('signup-last-name').value;
      const email = document.getElementById('signup-email').value;
      const password = document.getElementById('signup-password').value;
      const confirmPassword = document.getElementById('signup-confirm-password').value;
      if (password !== confirmPassword) {
        showLoading(false);
        showAuthAlert(translations[state.currentLanguage]['password_mismatch'], 'error');
        return;
      }
      auth.createUserWithEmailAndPassword(email, password)
        .then((userCredential) => {
          state.user = {
            uid: userCredential.user.uid,
            email: userCredential.user.email,
            displayName: `${firstName} ${lastName}`,
            phone: ''
          };
          return userCredential.user.updateProfile({
            displayName: `${firstName} ${lastName}`
          });
        })
        .then(() => {
          const userData = { firstName, lastName, email, phone: '' };
          return trackSync(database.ref(`users/${state.user.uid}`).set(userData));
        })
        .then(() => {
          const defaultCompanies = {
            [uuid.v4()]: { name: 'Peab' },
            [uuid.v4()]: { name: 'NCC' },
            [uuid.v4()]: { name: 'Skanska' }
          };
          return trackSync(database.ref(`users/${state.user.uid}/companies`).set(defaultCompanies));
        })
        .then(() => {
          return database.ref(`users/${state.user.uid}/companies`).once('value');
        })
        .then((snapshot) => {
          const companies = snapshot.val() || {};
          const companyIds = Object.keys(companies);
          const defaultProjects = {
            [uuid.v4()]: { name: 'Byggplats Alpha', code: 'CSA-01', companyId: companyIds[0] || '' },
            [uuid.v4()]: { name: 'Kontorsrenovering', code: 'ORN-22', companyId: companyIds[1] || '' },
            [uuid.v4()]: { name: 'Brounderhåll', code: 'BRM-45', companyId: companyIds[2] || '' },
            [uuid.v4()]: { name: 'Vägutbyggnad', code: 'HWY-12', companyId: companyIds[0] || '' }
          };
          return trackSync(database.ref(`users/${state.user.uid}/projects`).set(defaultProjects));
        })
        .then(() => {
          const defaultCompanySettings = {
            name: 'Exempel AB',
            address: 'Köpmangatan 5, plan 10',
            postal: '151 71 Södertälje',
            phone: '079-079 00 45',
            orgnr: '559096-5983'
          };
          return trackSync(database.ref(`users/${state.user.uid}/companySettings`).set(defaultCompanySettings));
        })
        .then(() => {
          showApp();
          loadUserProfile();
          setupRealtimeListeners();
          showLoading(false);
        })
        .catch((error) => {
          showLoading(false);
          showAuthAlert(error.message, 'error');
        });
    }
    
    function handleLogout(e) {
      e.preventDefault();
      auth.signOut().then(() => {
        state.user = null;
        state.companies = {};
        state.projects = {};
        state.records = {};
        showAuthScreen();
      });
    }
    
    function showAuthScreen() {
      document.getElementById('app').classList.add('hidden');
      document.getElementById('auth-container').classList.remove('hidden');
      document.getElementById('auth-alert').classList.add('hidden');
      document.getElementById('login-form').reset();
      document.getElementById('signup-form').reset();
    }
    
    function showApp() {
      document.getElementById('auth-container').classList.add('hidden');
      document.getElementById('app').classList.remove('hidden');
      document.getElementById('app').classList.add('fade-in');
      const today = new Date().toISOString().split('T')[0];
      document.getElementById('entry-date').value = today;
      suggestTimesByDay();
    }
    
    function loadUserProfile() {
      if (!state.user) return;
      return database.ref(`users/${state.user.uid}`).once('value').then(snapshot => {
        const userData = snapshot.val();
        if (userData) {
          state.user = { ...state.user, ...userData, firstName: userData.firstName || '', lastName: userData.lastName || '', phone: userData.phone || '' };
          updateUserInfo();
        }
      });
    }
    
    function loadCompanySettings() {
      if (!state.user) return;
      return database.ref(`users/${state.user.uid}/companySettings`).once('value').then(snapshot => {
        const settings = snapshot.val();
        if (settings) {
          state.companySettings = settings;
          updateCompanySettingsDisplay();
        }
      });
    }
    
    function updateCompanySettingsDisplay() {
      document.getElementById('company-name').value = state.companySettings.name || '';
      document.getElementById('company-address').value = state.companySettings.address || '';
      document.getElementById('company-postal').value = state.companySettings.postal || '';
      document.getElementById('company-phone').value = state.companySettings.phone || '';
      document.getElementById('company-orgnr').value = state.companySettings.orgnr || '';
    }
    
    function updateUserInfo() {
      if (!state.user) return;
      const fullName = `${state.user.firstName || ''} ${state.user.lastName || ''}`.trim();
      document.getElementById('user-name').textContent = fullName || 'Användare';
      document.getElementById('user-email').textContent = state.user.email || '';
      document.getElementById('user-phone').textContent = state.user.phone || '';
      document.getElementById('header-user-name').textContent = fullName || 'Användare';
      document.getElementById('header-user-email').textContent = state.user.email || '';
      document.getElementById('dropdown-user-name').textContent = fullName || 'Användare';
      document.getElementById('dropdown-user-email').textContent = state.user.email || '';
      const avatar = document.getElementById('user-avatar');
      const initials = state.user.firstName && state.user.lastName ? `${state.user.firstName.charAt(0)}${state.user.lastName.charAt(0)}` : 'U';
      avatar.textContent = initials;
      document.getElementById('edit-first-name').value = state.user.firstName || '';
      document.getElementById('edit-last-name').value = state.user.lastName || '';
      document.getElementById('edit-phone').value = state.user.phone || '';
    }
    
    function toggleUserDropdown() {
      const dropdown = document.getElementById('user-dropdown');
      dropdown.classList.toggle('hidden');
    }
    
    function toggleSettingsPanel() {
      const settingsPanel = document.getElementById('settings-panel');
      settingsPanel.classList.toggle('open');
      toggleUserDropdown();
    }
    
    function handleEditUser(e) {
      e.preventDefault();
      showLoading(true);
      const firstName = document.getElementById('edit-first-name').value;
      const lastName = document.getElementById('edit-last-name').value;
      const phone = document.getElementById('edit-phone').value;
      state.user.firstName = firstName;
      state.user.lastName = lastName;
      state.user.phone = phone;
      auth.currentUser.updateProfile({ displayName: `${firstName} ${lastName}` })
        .then(() => {
          const userUpdates = { firstName, lastName, phone };
          return trackSync(database.ref(`users/${state.user.uid}`).update(userUpdates));
        })
        .then(() => {
          updateUserInfo();
          closeEditUserModal();
          showLoading(false);
          showAlert(translations[state.currentLanguage]['profile_updated'], 'success');
        })
        .catch(error => {
          showLoading(false);
          showAlert(translations[state.currentLanguage]['update_error'] + error.message, 'error');
        });
    }
    
    function handleCompanySettings(e) {
      e.preventDefault();
      showLoading(true);
      const companySettings = {
        name: document.getElementById('company-name').value,
        address: document.getElementById('company-address').value,
        postal: document.getElementById('company-postal').value,
        phone: document.getElementById('company-phone').value,
        orgnr: document.getElementById('company-orgnr').value
      };
      trackSync(database.ref(`users/${state.user.uid}/companySettings`).set(companySettings))
        .then(() => {
          state.companySettings = companySettings;
          showLoading(false);
          showAlert(translations[state.currentLanguage]['settings_updated'], 'success');
        })
        .catch(error => {
          showLoading(false);
          showAlert(translations[state.currentLanguage]['save_error'] + error.message, 'error');
        });
    }
    
    function showLoading(show) {
      const overlay = document.getElementById('loading-overlay');
      if (show) {
        overlay.classList.remove('hidden');
      } else {
        overlay.classList.add('hidden');
      }
    }
    
    function showAuthAlert(message, type) {
      const alert = document.getElementById('auth-alert');
      alert.textContent = message;
      alert.className = `alert alert-${type === 'error' ? 'danger' : 'success'} fade-in`;
      alert.classList.remove('hidden');
      setTimeout(() => {
        alert.classList.add('hidden');
      }, 5000);
    }
    
    function showAlert(message, type) {
      const alertContainer = document.getElementById('alert-container');
      const alert = document.createElement('div');
      alert.className = `alert alert-${type === 'error' ? 'danger' : 'success'} fade-in`;
      alert.innerHTML = `
        <div class="flex items-center">
          <i class="fas ${type === 'error' ? 'fa-exclamation-circle' : 'fa-check-circle'} mr-2"></i>
          <span>${escapeHtml(message)}</span>
        </div>
      `;
      alertContainer.appendChild(alert);
      setTimeout(() => {
        alert.style.opacity = '0';
        setTimeout(() => {
          alertContainer.removeChild(alert);
        }, 300);
      }, 3000);
    }
    
    function loadCompanies() {
      const newProjectCompany = document.getElementById('new-project-company');
      const companyFilter = document.getElementById('company-filter');
      const companiesList = document.getElementById('companies-list');
      
      if (newProjectCompany) {
        newProjectCompany.innerHTML = '<option value="" data-i18n="select_company">' + translations[state.currentLanguage]['select_company'] + '</option>';
      }
      if (companyFilter) {
        companyFilter.innerHTML = '<option value="all" data-i18n="all_companies">' + translations[state.currentLanguage]['all_companies'] + '</option>';
      }
      if (companiesList) companiesList.innerHTML = '';
      
      Object.entries(state.companies).forEach(([id, company]) => {
        const option = document.createElement('option');
        option.value = id;
        option.textContent = company.name;
        
        if (newProjectCompany) newProjectCompany.appendChild(option.cloneNode(true));
        if (companyFilter) {
          const filterOption = document.createElement('option');
          filterOption.value = id;
          filterOption.textContent = company.name;
          companyFilter.appendChild(filterOption);
        }
        
        if (companiesList) {
          const item = document.createElement('div');
          item.className = 'company-item flex justify-between items-center p-2 border-b';
          item.setAttribute('data-id', id);
          item.innerHTML = `
            <span class="font-medium">${escapeHtml(company.name)}</span>
            <div>
              <button class="text-gray-500 hover:text-gray-700 mr-2 edit-company" data-id="${id}">
                <i class="fas fa-pencil-alt"></i>
              </button>
              <button class="text-red-500 hover:text-red-700 delete-company" data-id="${id}">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          `;
          companiesList.appendChild(item);
        }
      });
      
      document.querySelectorAll('.edit-company').forEach(btn => {
        btn.addEventListener('click', () => {
          const companyId = btn.dataset.id;
          const company = state.companies[companyId];
          if (company) {
            if (state.companyFormDirty && !confirm(translations[state.currentLanguage]['confirm_exit'])) return;
            state.editingCompanyId = companyId;
            document.getElementById('quick-company-name').value = company.name;
            showQuickCompanyForm();
          }
        });
      });
      
      document.querySelectorAll('.delete-company').forEach(btn => {
        btn.addEventListener('click', () => {
          const companyId = btn.dataset.id;
          const hasProjects = Object.values(state.projects).some(p => p.companyId === companyId);
          if (hasProjects) {
            alert(translations[state.currentLanguage]['company_has_projects']);
            return;
          }
          if (confirm(translations[state.currentLanguage]['confirm_delete'])) {
            trackSync(database.ref(`users/${state.user.uid}/companies/${companyId}`).remove())
              .then(() => showAlert(translations[state.currentLanguage]['company_deleted'], 'success'))
              .catch(error => showAlert(translations[state.currentLanguage]['delete_error'] + error.message, 'error'));
          }
        });
      });
    }
    
    function loadProjects() {
      const projectFilter = document.getElementById('project-filter');
      const exportProject = document.getElementById('export-project');
      const projectsList = document.getElementById('projects-list');
      
      if (projectFilter) {
        projectFilter.innerHTML = '<option value="all" data-i18n="all_projects">' + translations[state.currentLanguage]['all_projects'] + '</option>';
      }
      if (exportProject) {
        exportProject.innerHTML = '<option value="all" data-i18n="all_projects">' + translations[state.currentLanguage]['all_projects'] + '</option>';
      }
      if (projectsList) projectsList.innerHTML = '';
      
      Object.entries(state.projects).forEach(([id, project]) => {
        const company = state.companies[project.companyId] || { name: '?' };
        const displayText = `${company.name} - ${project.code} - ${project.name}`;
        
        if (projectFilter) {
          const option = document.createElement('option');
          option.value = id;
          option.textContent = displayText;
          projectFilter.appendChild(option.cloneNode(true));
        }
        if (exportProject) {
          const option = document.createElement('option');
          option.value = id;
          option.textContent = displayText;
          exportProject.appendChild(option.cloneNode(true));
        }
        
        if (projectsList) {
          const projectItem = document.createElement('div');
          projectItem.className = 'project-item flex justify-between items-center p-2 border-b';
          projectItem.setAttribute('data-id', id);
          projectItem.innerHTML = `
            <div>
              <span class="font-medium">${escapeHtml(project.name)}</span>
              <span class="text-sm text-gray-500 ml-2">${escapeHtml(project.code)}</span>
              <span class="text-xs text-gray-400 ml-2">${escapeHtml(company.name)}</span>
            </div>
            <div>
              <button class="text-gray-500 hover:text-gray-700 mr-2 edit-project" data-id="${id}">
                <i class="fas fa-pencil-alt"></i>
              </button>
              <button class="text-red-500 hover:text-red-700 delete-project" data-id="${id}">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          `;
          projectsList.appendChild(projectItem);
        }
      });
      
      document.querySelectorAll('.edit-project').forEach(btn => {
        btn.addEventListener('click', () => {
          const projectId = btn.dataset.id;
          const project = state.projects[projectId];
          if (project) {
            if (state.projectFormDirty && !confirm(translations[state.currentLanguage]['confirm_exit'])) return;
            state.editingProjectId = projectId;
            document.getElementById('new-project-name').value = project.name;
            document.getElementById('new-project-code').value = project.code;
            document.getElementById('new-project-company').value = project.companyId || '';
            state.projectFormDirty = false;
            switchToAddProjectTab();
          }
        });
      });
      
      document.querySelectorAll('.delete-project').forEach(btn => {
        btn.addEventListener('click', () => {
          const projectId = btn.dataset.id;
          if (confirm(translations[state.currentLanguage]['confirm_delete'])) {
            trackSync(database.ref(`users/${state.user.uid}/projects/${projectId}`).remove());
          }
        });
      });
    }
    
    async function handleTimeEntrySubmit(e) {
      e.preventDefault();
      const date = document.getElementById('entry-date').value;
      const projectId = document.getElementById('selected-project-id').value;
      const startTime = document.getElementById('start-time').value;
      const endTime = document.getElementById('end-time').value;
      const breakTime = parseInt(document.getElementById('break-time').value);
      if (!date || !projectId || !startTime || !endTime) {
        showAlert(translations[state.currentLanguage]['required_fields'], 'error');
        return;
      }
      const recordId = uuid.v4();
      const newRecord = {
        date,
        projectId,
        startTime,
        endTime,
        breakTime,
        notes: document.getElementById('notes').value,
        coworkers: document.getElementById('coworkers').value
      };
      // Validering: dubblett samma dag/projekt, överlapp, samma kund, dagsgräns
      if (window.TimeValidation && !(await window.TimeValidation.check(newRecord, null))) return;
      trackSync(database.ref(`users/${state.user.uid}/records/${recordId}`).set(newRecord))
        .then(() => {
          resetTimeEntryForm();
          showAlert(translations[state.currentLanguage]['record_saved'], 'success');
        })
        .catch(error => {
          showAlert(translations[state.currentLanguage]['save_error'] + error.message, 'error');
        });
    }
    
    function resetTimeEntryForm() {
      const form = document.getElementById('time-entry-form');
      const dateInput = document.getElementById('entry-date');
      if (!form) return;
      form.reset();
      const today = new Date().toISOString().split('T')[0];
      if (dateInput) dateInput.value = today;
      const companySearch = document.getElementById('company-search');
      const selectedCompanyId = document.getElementById('selected-company-id');
      const projectSearch = document.getElementById('project-search');
      const selectedProjectId = document.getElementById('selected-project-id');
      if (companySearch) companySearch.value = '';
      if (selectedCompanyId) selectedCompanyId.value = '';
      if (projectSearch) {
        projectSearch.value = '';
        projectSearch.disabled = true;
      }
      if (selectedProjectId) selectedProjectId.value = '';
      suggestTimesByDay();
    }
    
    function suggestTimesByDay(e) {
      let dateValue = '';
      if (e && e.target && typeof e.target.value !== 'undefined') {
        dateValue = e.target.value;
      } else {
        const dateInput = document.getElementById('entry-date');
        dateValue = dateInput ? dateInput.value : '';
      }
      if (!dateValue) return;
      const date = new Date(dateValue + 'T00:00:00');
      const day = date.getDay();
      const startInput = document.getElementById('start-time');
      const endInput = document.getElementById('end-time');
      const breakInput = document.getElementById('break-time');
      let startTime = '06:30';
      let endTime = '16:00';
      let breakMinutes;
      if (day >= 1 && day <= 4) {
        startTime = '06:30';
        endTime = '16:00';
        breakMinutes = '60';
      } else if (day === 5) {
        startTime = '06:30';
        endTime = '13:00';
        breakMinutes = '30';
      } else {
        startTime = '06:30';
        endTime = '13:00';
        breakMinutes = '30';
      }
      if (startInput) startInput.value = startTime;
      if (endInput) endInput.value = endTime;
      if (breakInput && typeof breakMinutes !== 'undefined') {
        const optionExists = !!breakInput.querySelector(`option[value="${breakMinutes}"]`);
        if (optionExists) {
          breakInput.value = breakMinutes;
        } else {
          const opt = document.createElement('option');
          opt.value = breakMinutes;
          opt.textContent = `${breakMinutes} minuter`;
          breakInput.appendChild(opt);
          breakInput.value = breakMinutes;
        }
      }
    }
    
    function loadRecords() {
      populateYearFilter();
      filterRecords();
    }
    
    function populateYearFilter() {
      const yearFilter = document.getElementById('year-filter');
      if (!yearFilter) return;
      yearFilter.innerHTML = '';
      const years = new Set();
      Object.values(state.records).forEach(record => {
        const year = new Date(record.date).getFullYear();
        years.add(year);
      });
      if (years.size === 0) {
        years.add(new Date().getFullYear());
      }
      const sortedYears = Array.from(years).sort((a, b) => b - a);
      sortedYears.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearFilter.appendChild(option);
      });
      yearFilter.value = state.currentYearFilter;
      const monthFilter = document.getElementById('month-filter');
      if (monthFilter) {
        monthFilter.innerHTML = '';
        const allMonthsOption = document.createElement('option');
        allMonthsOption.value = 'all';
        allMonthsOption.setAttribute('data-i18n', 'all_months');
        allMonthsOption.textContent = translations[state.currentLanguage]['all_months'];
        monthFilter.appendChild(allMonthsOption);
        for (let i = 1; i <= 12; i++) {
          const option = document.createElement('option');
          option.value = i;
          option.textContent = new Date(2023, i - 1, 1).toLocaleString(state.currentLanguage, { month: 'long' });
          monthFilter.appendChild(option);
        }
      }
    }
    
    function filterRecords() {
      const yearFilter = document.getElementById('year-filter');
      const monthFilter = document.getElementById('month-filter');
      const companyFilter = document.getElementById('company-filter');
      const projectFilter = document.getElementById('project-filter');
      
      if (yearFilter) state.currentYearFilter = parseInt(yearFilter.value);
      if (monthFilter) state.currentMonthFilter = monthFilter.value;
      if (companyFilter) state.currentCompanyFilter = companyFilter.value;
      if (projectFilter) state.currentProjectFilter = projectFilter.value;
      
      state.recordsOffset = 0;
      let filteredRecords = Object.entries(state.records).filter(([id, record]) => {
        const recordDate = new Date(record.date);
        const recordYear = recordDate.getFullYear();
        if (recordYear !== state.currentYearFilter) return false;
        if (state.currentMonthFilter !== 'all') {
          const recordMonth = recordDate.getMonth() + 1;
          if (parseInt(state.currentMonthFilter) !== recordMonth) return false;
        }
        if (state.currentProjectFilter !== 'all') {
          if (record.projectId !== state.currentProjectFilter) return false;
        }
        if (state.currentCompanyFilter !== 'all') {
          const project = state.projects[record.projectId];
          if (!project || project.companyId !== state.currentCompanyFilter) return false;
        }
        return true;
      });
      filteredRecords.sort((a, b) => new Date(b[1].date) - new Date(a[1].date));
      state.filteredRecords = filteredRecords;
      displayRecords();
      updateSummaryTable();
    }
    
    function displayRecords() {
      const entriesContainer = document.getElementById('entries-container');
      const loadMoreContainer = document.getElementById('load-more-container');
      if (!entriesContainer) return;
      entriesContainer.innerHTML = '';
      if (state.filteredRecords.length === 0) {
        entriesContainer.innerHTML = `<div class="text-gray-500 text-center py-6">${translations[state.currentLanguage]['no_records_found']}</div>`;
        if (loadMoreContainer) loadMoreContainer.classList.add('hidden');
        return;
      }
      let recordsToShow;
      if (state.recordsOffset === 0) {
        state.displayedRecords = [];
      }
      recordsToShow = state.filteredRecords.slice(state.recordsOffset, state.recordsOffset + state.recordsLimit);
      state.displayedRecords = state.displayedRecords.concat(recordsToShow);
      state.recordsOffset += state.recordsLimit;
      const recordsByMonth = {};
      state.displayedRecords.forEach(([id, record]) => {
        const date = new Date(record.date);
        const month = date.getMonth();
        const year = date.getFullYear();
        const monthKey = `${year}-${month}`;
        if (!recordsByMonth[monthKey]) {
          recordsByMonth[monthKey] = [];
        }
        recordsByMonth[monthKey].push([id, record]);
      });
      Object.keys(recordsByMonth).sort((a, b) => {
        const [aYear, aMonth] = a.split('-').map(Number);
        const [bYear, bMonth] = b.split('-').map(Number);
        if (aYear !== bYear) return bYear - aYear;
        return bMonth - aMonth;
      }).forEach(monthKey => {
        const [year, month] = monthKey.split('-').map(Number);
        const monthRecords = recordsByMonth[monthKey];
        const monthSeparator = document.createElement('div');
        monthSeparator.className = 'month-separator';
        monthSeparator.innerHTML = `<span>${new Date(year, month, 1).toLocaleString(state.currentLanguage, { month: 'long', year: 'numeric' })}</span><i class="fas fa-chevron-down"></i>`;
        const monthContent = document.createElement('div');
        monthContent.className = 'month-content collapsible-content';
        const recordsByWeek = {};
        monthRecords.forEach(([id, record]) => {
          const date = new Date(record.date);
          const week = getWeekNumber(date);
          if (!recordsByWeek[week]) {
            recordsByWeek[week] = [];
          }
          recordsByWeek[week].push([id, record]);
        });
        Object.keys(recordsByWeek).sort((a, b) => b - a).forEach(week => {
          const weekRecords = recordsByWeek[week];
          const weekSeparator = document.createElement('div');
          weekSeparator.className = 'week-separator';
          weekSeparator.textContent = `${translations[state.currentLanguage]['week']} ${week}`;
          monthContent.appendChild(weekSeparator);
          const recordsByDate = {};
          weekRecords.forEach(([id, record]) => {
            if (!recordsByDate[record.date]) {
              recordsByDate[record.date] = [];
            }
            recordsByDate[record.date].push([id, record]);
          });
          Object.keys(recordsByDate).sort((a, b) => new Date(b) - new Date(a)).forEach(date => {
            const dateRecords = recordsByDate[date];
            const formattedDate = formatDate(date);
            const dateSeparator = document.createElement('div');
            dateSeparator.className = 'text-sm font-medium text-gray-700 p-2 bg-gray-50';
            dateSeparator.textContent = formattedDate;
            monthContent.appendChild(dateSeparator);
            dateRecords.forEach(([id, record]) => {
              const project = state.projects[record.projectId] || { name: 'Okänd', code: '?' };
              const company = state.companies[project.companyId] || { name: '?' };
              const startTime = record.startTime.split(':');
              const endTime = record.endTime.split(':');
              const startMinutes = parseInt(startTime[0]) * 60 + parseInt(startTime[1]);
              const endMinutes = parseInt(endTime[0]) * 60 + parseInt(endTime[1]);
              const workedMinutes = endMinutes - startMinutes - record.breakTime;
              const workedHours = (workedMinutes / 60).toFixed(2);
              const recordElement = document.createElement('div');
              recordElement.className = 'entry p-2 hover:bg-gray-50';
              recordElement.innerHTML = `
                <div class="flex justify-between items-center">
                  <div>
                    <div class="font-medium">${record.startTime} - ${record.endTime} (${workedHours} h)</div>
                    <div class="text-sm text-gray-600">${escapeHtml(company.name)} - ${escapeHtml(project.code)} - ${escapeHtml(project.name)}</div>
                    ${record.notes ? `<div class="text-sm italic mt-1 entry-notes">${escapeHtml(record.notes)}</div>` : ''}
                    ${record.coworkers ? `<div class="text-xs text-gray-500 mt-1"><i class="fas fa-users mr-1"></i> ${escapeHtml(record.coworkers)}</div>` : ''}
                  </div>
                  <div>
                    <button class="text-gray-500 hover:text-gray-700 mr-2 edit-record" data-id="${id}">
                      <i class="fas fa-edit"></i>
                    </button>
                    <button class="text-red-500 hover:text-red-700 delete-record" data-id="${id}">
                      <i class="fas fa-trash"></i>
                    </button>
                  </div>
                </div>
              `;
              monthContent.appendChild(recordElement);
            });
          });
        });
        
        monthSeparator.addEventListener('click', () => {
          monthContent.classList.toggle('collapsed');
          const icon = monthSeparator.querySelector('i');
          if (monthContent.classList.contains('collapsed')) {
            icon.className = 'fas fa-chevron-right';
          } else {
            icon.className = 'fas fa-chevron-down';
          }
        });
        
        entriesContainer.appendChild(monthSeparator);
        entriesContainer.appendChild(monthContent);
        monthContent.classList.add('collapsed');
        const icon = monthSeparator.querySelector('i');
        icon.className = 'fas fa-chevron-right';
      });
      if (loadMoreContainer) {
        if (state.recordsOffset < state.filteredRecords.length) {
          loadMoreContainer.classList.remove('hidden');
        } else {
          loadMoreContainer.classList.add('hidden');
        }
      }
      document.querySelectorAll('.edit-record').forEach(btn => {
        btn.addEventListener('click', () => {
          const recordId = btn.dataset.id;
          openEditRecordModal(recordId);
        });
      });
      document.querySelectorAll('.delete-record').forEach(btn => {
        btn.addEventListener('click', () => {
          const recordId = btn.dataset.id;
          if (confirm(translations[state.currentLanguage]['confirm_delete'])) {
            deleteRecord(recordId);
          }
        });
      });
    }
	
    function loadMoreRecords() {
      displayRecords();
    }
    
    function formatDate(dateString) {
      const date = new Date(dateString);
      return date.toLocaleDateString(state.currentLanguage, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' });
    }
    
    function updateSummaryTable() {
      const tableBody = document.getElementById('resumenHoras').querySelector('tbody');
      if (!tableBody) return;
      tableBody.innerHTML = '';
      let totalHours = 0;
      const sortedRecords = [...state.filteredRecords].sort((a, b) => new Date(b[1].date) - new Date(a[1].date));
      sortedRecords.forEach(([id, record]) => {
        const project = state.projects[record.projectId] || { name: 'Okänd', code: '?' };
        const company = state.companies[project.companyId] || { name: '?' };
        const startTime = record.startTime.split(':');
        const endTime = record.endTime.split(':');
        const startMinutes = parseInt(startTime[0]) * 60 + parseInt(startTime[1]);
        const endMinutes = parseInt(endTime[0]) * 60 + parseInt(endTime[1]);
        const workedMinutes = endMinutes - startMinutes - record.breakTime;
        const workedHours = workedMinutes / 60;
        totalHours += workedHours;
        const date = new Date(record.date);
        const week = getWeekNumber(date);
        const row = document.createElement('tr');
        row.className = 'border-b hover:bg-gray-50';
        row.innerHTML = `
          <td class="py-2 px-3">${formatDate(record.date)}</td>
          <td class="py-2 px-3">${week}</td>
          <td class="py-2 px-3">${escapeHtml(company.name)} - ${escapeHtml(project.code)} - ${escapeHtml(project.name)}</td>
          <td class="py-2 px-3 text-right">${workedHours.toFixed(2)}</td>
          <td class="py-2 px-3 text-right">${record.breakTime} min</td>
        `;
        tableBody.appendChild(row);
      });
      document.getElementById('total-mes').textContent = totalHours.toFixed(2);
    }
    
    function getWeekNumber(date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + 3 - (d.getDay() + 6) % 7);
      const week1 = new Date(d.getFullYear(), 0, 4);
      return 1 + Math.round(((d - week1) / 86400000 - 3 + (week1.getDay() + 6) % 7) / 7);
    }
    
    function initCharts() {
      initWeeklyChart();
      initProjectChart();
    }
    
    function initWeeklyChart() {
      const ctx = document.getElementById('weekly-chart')?.getContext('2d');
      if (!ctx) return;
      if (state.weeklyChart) {
        state.weeklyChart.destroy();
      }
      const { labels, data } = prepareWeeklyChartData('monthly');
      state.weeklyChart = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: translations[state.currentLanguage]['hours_per_week'],
            data,
            backgroundColor: 'rgba(112, 48, 160, 0.78)',
            borderColor: 'rgba(112, 48, 160, 1)',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
              title: {
                display: true,
                text: translations[state.currentLanguage]['worked_hours']
              }
            }
          }
        }
      });
    }
    
    function prepareWeeklyChartData(view) {
      const currentYear = new Date().getFullYear();
      let labels = [];
      let data = [];
      if (view === 'monthly') {
        for (let i = 3; i >= 0; i--) {
          const weekNumber = getWeekNumber(new Date()) - i;
          labels.push(`${translations[state.currentLanguage]['week']} ${weekNumber}`);
          const weekHours = calculateHoursForWeek(currentYear, weekNumber);
          data.push(weekHours);
        }
      } else {
        for (let i = 11; i >= 0; i--) {
          const weekNumber = getWeekNumber(new Date()) - i;
          labels.push(`${translations[state.currentLanguage]['week']} ${weekNumber}`);
          const weekHours = calculateHoursForWeek(currentYear, weekNumber);
          data.push(weekHours);
        }
      }
      return { labels, data };
    }
    
    function calculateHoursForWeek(year, week) {
      let totalHours = 0;
      Object.values(state.records).forEach(record => {
        const recordDate = new Date(record.date);
        const recordYear = recordDate.getFullYear();
        const recordWeek = getWeekNumber(recordDate);
        if (recordYear === year && recordWeek === week) {
          const startTime = record.startTime.split(':');
          const endTime = record.endTime.split(':');
          const startMinutes = parseInt(startTime[0]) * 60 + parseInt(startTime[1]);
          const endMinutes = parseInt(endTime[0]) * 60 + parseInt(endTime[1]);
          const workedMinutes = endMinutes - startMinutes - record.breakTime;
          const workedHours = workedMinutes / 60;
          totalHours += workedHours;
        }
      });
      return totalHours;
    }
    
    function initProjectChart() {
      const ctx = document.getElementById('project-chart')?.getContext('2d');
      if (!ctx) return;
      if (state.projectChart) {
        state.projectChart.destroy();
      }
      const projectHours = {};
      Object.entries(state.projects).forEach(([id]) => {
        projectHours[id] = 0;
      });
      Object.values(state.records).forEach(record => {
        if (projectHours[record.projectId] !== undefined) {
          const startTime = record.startTime.split(':');
          const endTime = record.endTime.split(':');
          const startMinutes = parseInt(startTime[0]) * 60 + parseInt(startTime[1]);
          const endMinutes = parseInt(endTime[0]) * 60 + parseInt(endTime[1]);
          const workedMinutes = endMinutes - startMinutes - record.breakTime;
          const workedHours = workedMinutes / 60;
          projectHours[record.projectId] += workedHours;
        }
      });
      const labels = [];
      const data = [];
      const backgroundColor = [];
      const colors = ['#7030a0', '#6f74b7', '#0f9d76', '#e0951f', '#b5acd4', '#c2410c', '#2563eb', '#a21caf', '#0891b2', '#65a30d'];
      let colorIndex = 0;
      Object.entries(projectHours).forEach(([projectId, hours]) => {
        const project = state.projects[projectId];
        const company = state.companies[project?.companyId] || { name: '?' };
        if (project && hours > 0) {
          labels.push(`${company.name} - ${project.code} - ${project.name}`);
          data.push(hours);
          backgroundColor.push(colors[colorIndex % colors.length]);
          colorIndex++;
        }
      });
      state.projectChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data,
            backgroundColor,
            borderColor: 'white',
            borderWidth: 1
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'right',
            }
          }
        }
      });
    }
    
    function toggleChartView(e) {
      const view = e.target.dataset.view;
      document.querySelectorAll('.view-toggle').forEach(btn => {
        btn.classList.remove('active', 'bg-blue-100');
      });
      e.target.classList.add('active', 'bg-blue-100');
      const { labels, data } = prepareWeeklyChartData(view);
      if (state.weeklyChart) {
        state.weeklyChart.data.labels = labels;
        state.weeklyChart.data.datasets[0].data = data;
        state.weeklyChart.update();
      }
    }
    
    function updateStatistics() {
      let totalHours = 0;
      let totalDays = new Set();
      let weekHours = 0;
      let monthHours = 0;
      const currentDate = new Date();
      const currentYear = currentDate.getFullYear();
      const currentMonth = currentDate.getMonth();
      const currentWeek = getWeekNumber(currentDate);
      Object.values(state.records).forEach(record => {
        const recordDate = new Date(record.date);
        const recordYear = recordDate.getFullYear();
        const recordMonth = recordDate.getMonth();
        const recordWeek = getWeekNumber(recordDate);
        const startTime = record.startTime.split(':');
        const endTime = record.endTime.split(':');
        const startMinutes = parseInt(startTime[0]) * 60 + parseInt(startTime[1]);
        const endMinutes = parseInt(endTime[0]) * 60 + parseInt(endTime[1]);
        const workedMinutes = endMinutes - startMinutes - record.breakTime;
        const workedHours = workedMinutes / 60;
        totalHours += workedHours;
        totalDays.add(record.date);
        if (recordYear === currentYear && recordWeek === currentWeek) {
          weekHours += workedHours;
        }
        if (recordYear === currentYear && recordMonth === currentMonth) {
          monthHours += workedHours;
        }
      });
      document.getElementById('total-hours').textContent = totalHours.toFixed(2);
      document.getElementById('total-days').textContent = totalDays.size;
      document.getElementById('week-hours').textContent = weekHours.toFixed(2);
      document.getElementById('month-hours').textContent = monthHours.toFixed(2);
    }
    
    function handleAddProject(e) {
      e.preventDefault();
      const companyId = document.getElementById('new-project-company').value;
      const name = document.getElementById('new-project-name').value;
      const code = document.getElementById('new-project-code').value;
      if (!companyId || !name || !code) {
        showAlert(translations[state.currentLanguage]['required_fields'], 'error');
        return;
      }
      if (state.editingProjectId) {
        const projectRef = database.ref(`users/${state.user.uid}/projects/${state.editingProjectId}`);
        trackSync(projectRef.update({ name, code, companyId }))
          .then(() => {
            resetProjectForm();
            switchToProjectsTab();
            showAlert(translations[state.currentLanguage]['project_updated'], 'success');
          })
          .catch(error => {
            showAlert(translations[state.currentLanguage]['update_error'] + error.message, 'error');
          });
      } else {
        const projectId = uuid.v4();
        const newProject = { name, code, companyId };
        trackSync(database.ref(`users/${state.user.uid}/projects/${projectId}`).set(newProject))
          .then(() => {
            resetProjectForm();
            switchToProjectsTab();
            showAlert(translations[state.currentLanguage]['project_added'], 'success');
          })
          .catch(error => {
            showAlert(translations[state.currentLanguage]['save_error'] + error.message, 'error');
          });
      }
    }
    
    function openProjectModal() {
      resetProjectForm();
      document.getElementById('project-modal').classList.remove('hidden');
      document.getElementById('project-modal').classList.add('flex');
      switchToProjectsTab();
      document.getElementById('project-search').value = '';
      filterProjectsList();
    }
    
    function switchToProjectsTab() {
      document.getElementById('projects-tab').classList.add('tab-active');
      document.getElementById('add-project-tab').classList.remove('tab-active');
      document.getElementById('companies-tab').classList.remove('tab-active');
      document.getElementById('view-projects-content').classList.remove('hidden');
      document.getElementById('add-project-content').classList.add('hidden');
      document.getElementById('view-companies-content').classList.add('hidden');
    }
    
    function switchToAddProjectTab() {
      document.getElementById('add-project-tab').classList.add('tab-active');
      document.getElementById('projects-tab').classList.remove('tab-active');
      document.getElementById('companies-tab').classList.remove('tab-active');
      document.getElementById('add-project-content').classList.remove('hidden');
      document.getElementById('view-projects-content').classList.add('hidden');
      document.getElementById('view-companies-content').classList.add('hidden');
    }
    
    function switchToCompaniesTab() {
      document.getElementById('companies-tab').classList.add('tab-active');
      document.getElementById('projects-tab').classList.remove('tab-active');
      document.getElementById('add-project-tab').classList.remove('tab-active');
      document.getElementById('view-companies-content').classList.remove('hidden');
      document.getElementById('view-projects-content').classList.add('hidden');
      document.getElementById('add-project-content').classList.add('hidden');
      document.getElementById('company-search').value = '';
      filterCompaniesList();
    }
    
    function openEditUserModal() {
      document.getElementById('edit-user-modal').classList.remove('hidden');
      document.getElementById('edit-user-modal').classList.add('flex');
      document.getElementById('edit-first-name').value = state.user.firstName || '';
      document.getElementById('edit-last-name').value = state.user.lastName || '';
      document.getElementById('edit-phone').value = state.user.phone || '';
    }
    
    function closeEditUserModal() {
      document.getElementById('edit-user-modal').classList.add('hidden');
      document.getElementById('edit-user-modal').classList.remove('flex');
    }
    
    function openEditRecordModal(recordId) {
      const record = state.records[recordId];
      if (!record) return;
      
      const project = state.projects[record.projectId] || {};
      const company = state.companies[project.companyId] || {};
      
      document.getElementById('edit-record-id').value = recordId;
      document.getElementById('edit-entry-date').value = record.date;
      
      const editCompanySearch = document.getElementById('edit-company-search');
      const editSelectedCompanyId = document.getElementById('edit-selected-company-id');
      const editProjectSearch = document.getElementById('edit-project-search');
      const editSelectedProjectId = document.getElementById('edit-selected-project-id');
      
      if (editCompanySearch) editCompanySearch.value = company.name || '';
      if (editSelectedCompanyId) editSelectedCompanyId.value = project.companyId || '';
      if (editProjectSearch) editProjectSearch.disabled = !project.companyId;
      
      if (project.companyId) {
        if (editProjectSearch) editProjectSearch.value = project.code ? `${project.code} - ${project.name}` : project.name || '';
        if (editSelectedProjectId) editSelectedProjectId.value = record.projectId;
      } else {
        if (editProjectSearch) editProjectSearch.value = '';
        if (editSelectedProjectId) editSelectedProjectId.value = '';
      }
      
      document.getElementById('edit-start-time').value = record.startTime;
      document.getElementById('edit-end-time').value = record.endTime;
      document.getElementById('edit-break-time').value = record.breakTime;
      document.getElementById('edit-notes').value = record.notes || '';
      document.getElementById('edit-coworkers').value = record.coworkers || '';
      
      document.getElementById('edit-record-modal').classList.remove('hidden');
      document.getElementById('edit-record-modal').classList.add('flex');
    }
    
    function closeEditRecordModal() {
      document.getElementById('edit-record-modal').classList.add('hidden');
      document.getElementById('edit-record-modal').classList.remove('flex');
    }
    
    async function handleEditRecord(e) {
      e.preventDefault();
      
      const recordId = document.getElementById('edit-record-id').value;
      const projectId = document.getElementById('edit-selected-project-id').value;
      
      if (!projectId) {
        showAlert('Välj ett projekt', 'error');
        return;
      }
      
      const updatedRecord = {
        date: document.getElementById('edit-entry-date').value,
        projectId: projectId,
        startTime: document.getElementById('edit-start-time').value,
        endTime: document.getElementById('edit-end-time').value,
        breakTime: parseInt(document.getElementById('edit-break-time').value),
        notes: document.getElementById('edit-notes').value,
        coworkers: document.getElementById('edit-coworkers').value
      };
      // Samma validering som för nya poster; posten själv räknas inte som konflikt
      if (window.TimeValidation && !(await window.TimeValidation.check(updatedRecord, recordId))) return;
      
      trackSync(database.ref(`users/${state.user.uid}/records/${recordId}`).set(updatedRecord))
        .then(() => {
          closeEditRecordModal();
          showAlert(translations[state.currentLanguage]['record_updated'], 'success');
        })
        .catch(error => {
          showAlert(translations[state.currentLanguage]['update_error'] + error.message, 'error');
        });
    }
    
    function handleDeleteRecord() {
      const recordId = document.getElementById('edit-record-id').value;
      if (confirm(translations[state.currentLanguage]['confirm_delete'])) {
        deleteRecord(recordId);
        closeEditRecordModal();
      }
    }
    
    function deleteRecord(recordId) {
      trackSync(database.ref(`users/${state.user.uid}/records/${recordId}`).remove())
        .then(() => {
          showAlert(translations[state.currentLanguage]['record_deleted'], 'success');
        })
        .catch(error => {
          showAlert(translations[state.currentLanguage]['delete_error'] + error.message, 'error');
        });
    }
    
    function toggleRecordsVisibility() {
      const recordsContent = document.getElementById('records-content');
      const toggleButton = document.getElementById('toggle-records');
      if (!recordsContent || !toggleButton) return;
      if (recordsContent.classList.contains('hidden')) {
        recordsContent.classList.remove('hidden');
        toggleButton.innerHTML = '<i class="fas fa-chevron-up"></i>';
      } else {
        recordsContent.classList.add('hidden');
        toggleButton.innerHTML = '<i class="fas fa-chevron-down"></i>';
      }
    }
    
    function toggleSummaryVisibility() {
      const summaryContent = document.getElementById('summary-content');
      const toggleButton = document.getElementById('toggle-summary');
      if (!summaryContent || !toggleButton) return;
      if (summaryContent.classList.contains('hidden')) {
        summaryContent.classList.remove('hidden');
        toggleButton.innerHTML = '<i class="fas fa-chevron-up"></i>';
      } else {
        summaryContent.classList.add('hidden');
        toggleButton.innerHTML = '<i class="fas fa-chevron-down"></i>';
      }
    }
    
    function openExportModal(type) {
      state.exportType = type;
      const exportModal = document.getElementById('export-modal');
      const exportTitle = document.getElementById('export-modal-title');
      if (!exportModal || !exportTitle) return;
      if (type === 'pdf') {
        exportTitle.textContent = translations[state.currentLanguage]['export_pdf'];
      } else {
        exportTitle.textContent = translations[state.currentLanguage]['export_word'];
      }
      const now = new Date();
      const firstDayLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      const lastDayLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
      const formatDateForInput = (date) => {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      };
      const exportStartDate = document.getElementById('export-start-date');
      const exportEndDate = document.getElementById('export-end-date');
      if (exportStartDate) exportStartDate.value = formatDateForInput(firstDayLastMonth);
      if (exportEndDate) exportEndDate.value = formatDateForInput(lastDayLastMonth);
      exportModal.classList.remove('hidden');
      exportModal.classList.add('flex');
    }
    
    function closeExportModal() {
      const exportModal = document.getElementById('export-modal');
      if (exportModal) {
        exportModal.classList.add('hidden');
        exportModal.classList.remove('flex');
      }
    }
    
    function handleExport(e) {
      e.preventDefault();
      closeExportModal();
      const startDate = document.getElementById('export-start-date').value;
      const endDate = document.getElementById('export-end-date').value;
      const projectId = document.getElementById('export-project').value;
      const sortBy = document.getElementById('export-sort-by').value;
      const order = document.getElementById('export-order').value;
      let exportRecords = Object.entries(state.records).filter(([id, record]) => {
        if (projectId !== 'all' && record.projectId !== projectId) return false;
        const recordDate = new Date(record.date);
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (recordDate < start || recordDate > end) return false;
        return true;
      });
      exportRecords.sort((a, b) => {
        const recordA = a[1];
        const recordB = b[1];
        let comparison = 0;
        if (sortBy === 'date') {
          const dateA = new Date(recordA.date);
          const dateB = new Date(recordB.date);
          if (dateA > dateB) comparison = 1;
          else if (dateA < dateB) comparison = -1;
          else {
            if (recordA.startTime > recordB.startTime) comparison = 1;
            else if (recordA.startTime < recordB.startTime) comparison = -1;
            else comparison = 0;
          }
        } else {
          const projectA = state.projects[recordA.projectId]?.name || '';
          const projectB = state.projects[recordB.projectId]?.name || '';
          if (projectA > projectB) comparison = 1;
          else if (projectA < projectB) comparison = -1;
          else comparison = 0;
        }
        if (order === 'asc') {
          return comparison;
        } else {
          return comparison * -1;
        }
      });
      if (state.exportType === 'pdf') {
        exportToPDF(exportRecords, startDate, endDate);
      } else {
        exportToWord(exportRecords, startDate, endDate);
      }
    }
    
    function formatDateShort(dateString) {
      const date = new Date(dateString);
      const year = date.getFullYear().toString().substring(2);
      const month = (date.getMonth() + 1).toString().padStart(2, '0');
      const day = date.getDate().toString().padStart(2, '0');
      return `${year}-${month}-${day}`;
    }
    
    function getSwedishDayName(date) {
      const days = ['Söndag', 'Måndag', 'Tisdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lördag'];
      return days[date.getDay()];
    }
    
    async function exportToPDF(records, startDate, endDate) {
      showLoading(true);
      try {
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = { left: 15, right: 15, top: 20, bottom: 25 };
        let y = margin.top;
        let currentPage = 1;
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(12);
        pdf.setTextColor(40, 40, 40);
        pdf.text(state.companySettings.name || 'Exempel AB', margin.left, y);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(9);
        pdf.setTextColor(100, 100, 100);
        y += 4;
        pdf.text(state.companySettings.address || 'Köpmangatan 5, plan 10', margin.left, y); y += 3.5;
        pdf.text(state.companySettings.postal || '151 71 Södertälje', margin.left, y); y += 3.5;
        pdf.text(`Tel: ${state.companySettings.phone || '079-079 00 45'}`, margin.left, y); y += 3.5;
        pdf.text(`Org.nr: ${state.companySettings.orgnr || '559096-5983'}`, margin.left, y);
        y += 8;
        pdf.setDrawColor(200, 200, 200);
        pdf.line(margin.left, y, pageWidth - margin.right, y);
        y += 5;
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(16);
        pdf.setTextColor(30, 64, 124);
        pdf.text("ARBETSRAPPORT", pageWidth / 2, y, { align: "center" });
        y += 10;
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(10);
        pdf.setTextColor(60, 60, 60);
        const formattedStartDate = formatDateShort(startDate);
        const formattedEndDate = formatDateShort(endDate);
        pdf.text(`Mätningsingenjör: ${state.user.firstName} ${state.user.lastName}`, margin.left, y); 
        pdf.text(`Period: ${formattedStartDate} - ${formattedEndDate}`, pageWidth - margin.right, y, { align: "right" });
        y += 7;
        pdf.setFontSize(8);
        const headers = ["Datum", "Dag", "Från", "Till", "Rast (h)", "Timmar", "Projekt", "Beskrivning"];
        let colWidths = [22, 16, 12, 12, 14, 14, 32, 48];
        const availableWidth = pageWidth - margin.left - margin.right;
        let tableWidth = colWidths.reduce((a, b) => a + b, 0);
        if (tableWidth > availableWidth) {
          const scale = availableWidth / tableWidth;
          colWidths = colWidths.map(w => Math.floor(w * scale));
          tableWidth = availableWidth;
        }
        const xStart = margin.left;
        const lineHeight = 4;
        const headerHeight = lineHeight + 3;
        const cellPadding = 1.5;
        function drawTableHeader(currentY) {
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(8);
          pdf.setTextColor(255, 255, 255);
          let x = xStart;
          headers.forEach((h, i) => {
            pdf.setFillColor(30, 64, 124);
            pdf.rect(x, currentY, colWidths[i], headerHeight, 'F');
            pdf.setDrawColor(200, 200, 200);
            pdf.rect(x, currentY, colWidths[i], headerHeight);
            const textWidth = pdf.getTextWidth(h);
            const textX = x + (colWidths[i] - textWidth) / 2;
            pdf.text(h, textX, currentY + lineHeight);
            x += colWidths[i];
          });
          pdf.setTextColor(0, 0, 0);
          return currentY + headerHeight;
        }
        y = drawTableHeader(y);
        pdf.setFont("helvetica", "normal");
        pdf.setFontSize(8);
        pdf.setTextColor(40, 40, 40);
        let totalHours = 0;
        function addPageAndHeader() {
          pdf.addPage();
          currentPage++;
          y = margin.top;
          pdf.setFont("helvetica", "bold");
          pdf.setFontSize(10);
          pdf.setTextColor(30, 64, 124);
          pdf.text("ARBETSRAPPORT - Fortsättning", pageWidth / 2, y, { align: "center" });
          y += 6;
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(8);
          pdf.setTextColor(100, 100, 100);
          pdf.text(`Mätningsingenjör: ${state.user.firstName} ${state.user.lastName}`, margin.left, y);
          pdf.text(`Period: ${formattedStartDate} - ${formattedEndDate}`, pageWidth - margin.right, y, { align: "right" });
          y += 10;
          y = drawTableHeader(y);
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(8);
          pdf.setTextColor(40, 40, 40);
        }
        for (const [id, record] of records) {
          const project = state.projects[record.projectId] || { name: "Okänd", code: "?" };
          const dateStr = formatDateShort(record.date);
          const dayName = getSwedishDayName(new Date(record.date));
          const [sh, sm] = record.startTime.split(":").map(Number);
          const [eh, em] = record.endTime.split(":").map(Number);
          const workedMinutes = (eh * 60 + em) - (sh * 60 + sm) - record.breakTime;
          const workedHours = workedMinutes / 60;
          totalHours += workedHours;
          const row = [
            dateStr,
            dayName,
            record.startTime,
            record.endTime,
            (record.breakTime / 60).toFixed(2),
            workedHours.toFixed(2),
            `${project.code} - ${project.name}`,
            record.notes || ""
          ];
          const cellHeights = row.map((text, i) => {
            const lines = pdf.splitTextToSize(String(text || ""), colWidths[i] - (cellPadding * 2));
            return Math.max(lines.length * lineHeight, lineHeight);
          });
          const rowHeight = Math.max(...cellHeights) + (cellPadding * 2);
          if (y + rowHeight > pageHeight - margin.bottom) {
            addPageAndHeader();
          }
          let x = xStart;
          for (let i = 0; i < row.length; i++) {
            const cellText = String(row[i] || "");
            const lines = pdf.splitTextToSize(cellText, colWidths[i] - (cellPadding * 2));
            const cellHeight = rowHeight;
            if (records.indexOf([id, record]) % 2 === 0) {
              pdf.setFillColor(248, 249, 250);
              pdf.rect(x, y, colWidths[i], cellHeight, 'F');
            }
            pdf.setDrawColor(220, 220, 220);
            pdf.rect(x, y, colWidths[i], cellHeight);
            pdf.setTextColor(40, 40, 40);
            for (let j = 0; j < lines.length; j++) {
              const textY = y + cellPadding + 2.5 + (j * lineHeight);
              pdf.text(lines[j], x + cellPadding, textY, { maxWidth: colWidths[i] - (cellPadding * 2) });
            }
            x += colWidths[i];
          }
          y += rowHeight;
        }
        const totalSectionHeight = 12;
        if (y + totalSectionHeight > pageHeight - margin.bottom) {
          addPageAndHeader();
        }
        y += 5;
        pdf.setDrawColor(200, 200, 200);
        pdf.line(margin.left, y, pageWidth - margin.right, y);
        y += 8;
        pdf.setFont("helvetica", "bold");
        pdf.setFontSize(11);
        pdf.setTextColor(30, 64, 124);
        const totalText = `TOTALT ARBETADE TIMMAR: ${totalHours.toFixed(2)}`;
        const totalTextWidth = pdf.getTextWidth(totalText);
        const totalX = pageWidth - margin.right - totalTextWidth;
        pdf.text(totalText, totalX, y);
        const totalPages = pdf.internal.getNumberOfPages();
        for (let i = 1; i <= totalPages; i++) {
          pdf.setPage(i);
          pdf.setFont("helvetica", "normal");
          pdf.setFontSize(8);
          pdf.setTextColor(120, 120, 120);
          const footerText = `Sida ${i} av ${totalPages}`;
          const footerY = pageHeight - 10;
          pdf.text(footerText, pageWidth / 2, footerY, { align: "center" });
        }
        const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const filename = `Arbetstrapport_${state.user.lastName}_${timestamp}.pdf`;
        pdf.save(filename);
        showAlert(translations[state.currentLanguage]["export_success"], "success");
      } catch (error) {
        console.error("Error generating PDF:", error);
        showAlert("Error generating PDF: " + error.message, "error");
      } finally {
        showLoading(false);
      }
    }
    
    function exportToWord(records, startDate, endDate) {
      showLoading(true);
      try {
        let content = `
          <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/1999/xhtml">
          <head>
            <meta charset="utf-8">
            <title>Arbetstrapport</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 0; padding: 20px; color: #333; }
              .header { margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #1e4094; }
              .company-info { margin-bottom: 10px; }
              .company-name { font-size: 18px; font-weight: bold; color: #1e4094; margin-bottom: 5px; }
              .company-details { font-size: 11px; color: #666; line-height: 1.4; }
              h1 { color: #1e4094; font-size: 24px; text-align: center; margin: 20px 0; }
              .report-info { background-color: #f8f9fa; padding: 15px; margin: 20px 0; border-radius: 5px; font-size: 12px; }
              .report-info strong { color: #1e4094; }
              table { border-collapse: collapse; width: 100%; font-size: 11px; margin: 20px 0; }
              th { background-color: #1e4094; color: white; padding: 10px 8px; text-align: left; font-weight: bold; border: 1px solid #ddd; }
              td { border: 1px solid #ddd; padding: 8px; text-align: left; vertical-align: top; }
              tr:nth-child(even) { background-color: #f8f9fa; }
              .total-section { margin-top: 20px; padding-top: 15px; border-top: 2px solid #1e4094; text-align: right; font-weight: bold; font-size: 12px; color: #1e4094; }
              .footer { margin-top: 30px; text-align: center; font-size: 10px; color: #888; font-style: italic; }
            </style>
          </head>
          <body>
            <div class="header">
              <div class="company-info">
                <div class="company-name">${state.companySettings.name || 'Exempel AB'}</div>
                <div class="company-details">
                  ${state.companySettings.address || 'Köpmangatan 5, plan 10'}<br>
                  ${state.companySettings.postal || '151 71 Södertälje'}<br>
                  Tel: ${state.companySettings.phone || '079-079 00 45'}<br>
                  Org.nr: ${state.companySettings.orgnr || '559096-5983'}
                </div>
              </div>
            </div>
            <h1>ARBETSRAPPORT</h1>
            <div class="report-info">
              <strong>Mätningsingenjör:</strong> ${state.user.firstName} ${state.user.lastName}<br>
              <strong>Period:</strong> ${formatDateShort(startDate)} - ${formatDateShort(endDate)}<br>
              <strong>Genereringsdatum:</strong> ${new Date().toLocaleDateString('sv-SE')}
            </div>
            <table>
              <thead>
                <tr>
                  <th>Datum</th>
                  <th>Dag</th>
                  <th>Från</th>
                  <th>Till</th>
                  <th>Rast (h)</th>
                  <th>Timmar</th>
                  <th>Projekt</th>
                  <th>Beskrivning</th>
                </tr>
              </thead>
              <tbody>
        `;
        let totalHours = 0;
        records.forEach(([id, record]) => {
          const project = state.projects[record.projectId] || { name: 'Okänd', code: '?' };
          const date = new Date(record.date);
          const dateStr = formatDateShort(record.date);
          const dayName = getSwedishDayName(date);
          const [startHours, startMinutes] = record.startTime.split(':').map(Number);
          const [endHours, endMinutes] = record.endTime.split(':').map(Number);
          const startTotalMinutes = startHours * 60 + startMinutes;
          const endTotalMinutes = endHours * 60 + endMinutes;
          const workedMinutes = endTotalMinutes - startTotalMinutes - record.breakTime;
          const workedHours = workedMinutes / 60;
          totalHours += workedHours;
          content += `
            <tr>
              <td>${dateStr}</td>
              <td>${dayName}</td>
              <td>${record.startTime}</td>
              <td>${record.endTime}</td>
              <td>${(record.breakTime / 60).toFixed(2)}</td>
              <td>${workedHours.toFixed(2)}</td>
              <td>${project.code} - ${project.name}</td>
              <td>${record.notes || ''}</td>
            </tr>
          `;
        });
        content += `
              </tbody>
            </table>
            <div class="total-section">
              TOTALT ARBETADE TIMMAR: ${totalHours.toFixed(2)}
            </div>
            <div class="footer"></div>
          </body>
          </html>
        `;
        const blob = new Blob([content], { type: 'application/msword' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
        const filename = `Arbetstrapport_${state.user.lastName}_${timestamp}.doc`;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showAlert(translations[state.currentLanguage]['export_success'], 'success');
      } catch (error) {
        console.error('Error generating Word document:', error);
        showAlert('Error generating Word document: ' + error.message, 'error');
      } finally {
        showLoading(false);
      }
    }
    
    function openPrintModal() {
      const yearSelect = document.getElementById('print-year');
      if (!yearSelect) return;
      yearSelect.innerHTML = '';
      const years = new Set();
      Object.values(state.records).forEach(record => {
        const year = new Date(record.date).getFullYear();
        years.add(year);
      });
      if (years.size === 0) {
        years.add(new Date().getFullYear());
      }
      const sortedYears = Array.from(years).sort((a, b) => b - a);
      sortedYears.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        yearSelect.appendChild(option);
      });
      const now = new Date();
      yearSelect.value = now.getFullYear();
      const printMonth = document.getElementById('print-month');
      if (printMonth) printMonth.value = now.getMonth() + 1;
      const printModal = document.getElementById('print-modal');
      if (printModal) {
        printModal.classList.remove('hidden');
        printModal.classList.add('flex');
      }
    }
    
    function closePrintModal() {
      const printModal = document.getElementById('print-modal');
      if (printModal) {
        printModal.classList.add('hidden');
        printModal.classList.remove('flex');
      }
    }
    
    function togglePrintDateFilters() {
      const currentMonthCheckbox = document.getElementById('print-current-month');
      const dateFilters = document.getElementById('print-date-filters');
      if (!currentMonthCheckbox || !dateFilters) return;
      if (currentMonthCheckbox.checked) {
        dateFilters.classList.add('hidden');
      } else {
        dateFilters.classList.remove('hidden');
      }
    }
    
    function handlePrint(e) {
      e.preventDefault();
      closePrintModal();
      const currentMonthCheckbox = document.getElementById('print-current-month');
      let startDate, endDate;
      if (currentMonthCheckbox && currentMonthCheckbox.checked) {
        const now = new Date();
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      } else {
        const year = parseInt(document.getElementById('print-year').value);
        const month = parseInt(document.getElementById('print-month').value);
        startDate = new Date(year, month - 1, 1);
        endDate = new Date(year, month, 0);
      }
      const formatDateForFilter = (date) => {
        return date.toISOString().split('T')[0];
      };
      const startDateStr = formatDateForFilter(startDate);
      const endDateStr = formatDateForFilter(endDate);
      let printRecords = Object.entries(state.records).filter(([id, record]) => {
        const recordDate = new Date(record.date);
        return recordDate >= new Date(startDateStr) && recordDate <= new Date(endDateStr);
      });
      printRecords.sort((a, b) => new Date(a[1].date) - new Date(b[1].date));
      generatePrintContent(printRecords, startDateStr, endDateStr);
    }
    
    function generatePrintContent(records, startDate, endDate) {
      const printContainer = document.createElement('div');
      printContainer.id = 'print-container';
      printContainer.style.padding = '20px';
      printContainer.style.fontFamily = 'Arial, sans-serif';
      printContainer.style.fontSize = '12px';
      printContainer.style.backgroundColor = 'white';
      let content = `
        <div style="margin-bottom: 20px; border-bottom: 2px solid #1e4094; padding-bottom: 15px;">
          <div style="font-size: 14px; font-weight: bold; color: #1e4094; margin-bottom: 5px;">
            ${state.companySettings.name || 'Exempel AB'}
          </div>
          <div style="font-size: 10px; color: #666;">
            ${state.companySettings.address || 'Köpmangatan 5, plan 10'}<br>
            ${state.companySettings.postal || '151 71 Södertälje'} | Tel: ${state.companySettings.phone || '079-079 00 45'}<br>
            Org.nr: ${state.companySettings.orgnr || '559096-5983'}
          </div>
        </div>
        <h1 style="color: #1e4094; text-align: center; font-size: 18px; margin: 15px 0;">ARBETSRAPPORT</h1>
        <div style="margin-bottom: 15px; font-size: 11px;">
          <strong>Mätningsingenjör:</strong> ${state.user.firstName} ${state.user.lastName}<br>
          <strong>Period:</strong> ${formatDateShort(startDate)} - ${formatDateShort(endDate)}<br>
          <strong>Genereringsdatum:</strong> ${new Date().toLocaleDateString('sv-SE')}
        </div>
        <table style="width: 100%; border-collapse: collapse; font-size: 10px;">
          <thead>
            <tr style="background-color: #1e4094; color: white;">
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Datum</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Dag</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Från</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Till</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: right;">Rast (h)</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: right;">Timmar</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Projekt</th>
              <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Beskrivning</th>
            </tr>
          </thead>
          <tbody>
      `;
      let totalHours = 0;
      records.forEach(([id, record]) => {
        const project = state.projects[record.projectId] || { name: 'Okänd', code: '?' };
        const date = new Date(record.date);
        const dateStr = formatDateShort(record.date);
        const dayName = getSwedishDayName(date);
        const [startHours, startMinutes] = record.startTime.split(':').map(Number);
        const [endHours, endMinutes] = record.endTime.split(':').map(Number);
        const startTotalMinutes = startHours * 60 + startMinutes;
        const endTotalMinutes = endHours * 60 + endMinutes;
        const workedMinutes = endTotalMinutes - startTotalMinutes - record.breakTime;
        const workedHours = workedMinutes / 60;
        totalHours += workedHours;
        content += `
          <tr>
            <td style="padding: 6px; border: 1px solid #ddd;">${dateStr}</td>
            <td style="padding: 6px; border: 1px solid #ddd;">${dayName}</td>
            <td style="padding: 6px; border: 1px solid #ddd;">${record.startTime}</td>
            <td style="padding: 6px; border: 1px solid #ddd;">${record.endTime}</td>
            <td style="padding: 6px; border: 1px solid #ddd; text-align: right;">${(record.breakTime / 60).toFixed(2)}</td>
            <td style="padding: 6px; border: 1px solid #ddd; text-align: right;">${workedHours.toFixed(2)}</td>
            <td style="padding: 6px; border: 1px solid #ddd;">${project.code} - ${project.name}</td>
            <td style="padding: 6px; border: 1px solid #ddd;">${record.notes || ''}</td>
          </tr>
        `;
      });
      content += `
          </tbody>
        </table>
        <div style="margin-top: 20px; text-align: right; font-weight: bold; font-size: 11px;">
          TOTALT ARBETADE TIMMAR: ${totalHours.toFixed(2)}
        </div>
        <div style="margin-top: 30px; text-align: center; font-size: 9px; color: #888; font-style: italic;"></div>
      `;
      printContainer.innerHTML = content;
      document.body.appendChild(printContainer);
      window.print();
      setTimeout(() => {
        if (document.body.contains(printContainer)) {
          document.body.removeChild(printContainer);
        }
      }, 100);
    }