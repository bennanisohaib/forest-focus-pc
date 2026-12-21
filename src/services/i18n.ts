import type { Language, NavTab } from '../types/forest';

export interface Dictionary {
  dir: 'ltr' | 'rtl';
  brandSub: string;
  offlineLabel: string;
  trackerOn: string;
  trackerPaused: string;
  nav: Record<NavTab, string>;
  titles: Record<NavTab, string>;
  common: {
    cancel: string;
    confirm: string;
    delete: string;
    save: string;
    done: string;
    retry: string;
    loading: string;
    language: string;
    theme: string;
    darkTheme: string;
    lightTheme: string;
    exportCsv: string;
    add: string;
    search: string;
    all: string;
    today: string;
    week: string;
    month: string;
    year: string;
    allTime: string;
    pause: string;
    resume: string;
    clear: string;
  };
  settings: {
    appearanceHeading: string;
    themeDesc: string;
    langDesc: string;
    strictMode: string;
    strictModeDesc: string;
    autoFocus: string;
    autoFocusDesc: string;
    screenTime: string;
    screenTimeDesc: string;
    soundEffects: string;
    soundEffectsDesc: string;
    notifications: string;
    notificationsDesc: string;
    minimizeToTray: string;
    minimizeToTrayDesc: string;
    launchAtStartup: string;
    launchAtStartupDesc: string;
    dailyGoal: string;
    dailyGoalDesc: string;
    breakDuration: string;
    breakDurationDesc: string;
    minutes: string;
    tagsHeading: string;
    newTagPlaceholder: string;
    addTag: string;
    backupHeading: string;
    backupDesc: string;
    exportJson: string;
    exportSessionsCsv: string;
    importJson: string;
    resetData: string;
    resetConfirmTitle: string;
    resetConfirmDesc: string;
    resetDone: string;
    exportedJson: string;
    exportedCsv: string;
    restoredJson: string;
  };
  timer: {
    countdown: string;
    stopwatch: string;
    deepFocus: string;
    sounds: string;
    soundMixer: string;
    locked: string;
    restBreak: string;
    breatheStretch: string;
    pausedStatus: string;
    growingStatus: string;
    idleHint: string;
    notePlaceholder: string;
    plant: string;
    finishAndPlant: string;
    giveUp: string;
    skipBreak: string;
    chooseTree: string;
    selected: string;
    coins: string;
    giveUpTitle: string;
    giveUpDesc: string;
    keepFocusing: string;
    treePlanted: string;
    focusedFor: string;
    earned: string;
    reflectionPlaceholder: string;
    takeBreak: string;
    treeWithered: string;
    distractedReason: string;
    manualReason: string;
    tryAgain: string;
    switchedTo: string;
    backToForest: string;
    witherIn: string;
  };
  screenTime: {
    activeTitle: string;
    pausedTitle: string;
    idleHint: string;
    lastActive: string;
    logsTab: string;
    appsTab: string;
    sitesTab: string;
    tabsTab: string;
    rulesTab: string;
    timelineTitle: string;
    timelineHint: string;
    totalTracked: string;
    productivityScore: string;
    topApp: string;
    topSite: string;
    timeQuality: string;
    productive: string;
    neutral: string;
    distracting: string;
    changeCategoryHint: string;
    logHeading: string;
    filterPlaceholder: string;
    when: string;
    where: string;
    inFocus: string;
    emptyLogs: string;
    clearConfirmTitle: string;
    clearConfirmDesc: string;
  };
}

const EN: Dictionary = {
  dir: 'ltr',
  brandSub: 'Offline PC v3.0',
  offlineLabel: 'OFFLINE v3.0',
  trackerOn: 'Screen tracker active',
  trackerPaused: 'Screen tracker paused',
  nav: {
    timer: 'Plant',
    tasks: 'Tasks',
    habits: 'Habits',
    forest: 'Forest',
    screentime: 'Screen Time',
    stats: 'Statistics',
    journal: 'Journal',
    achievements: 'Achievements',
    shop: 'Shop',
    challenges: 'Challenges',
    mindful: 'Mindful Space',
    guard: 'Deep Focus & Guard',
    settings: 'Settings',
  },
  titles: {
    timer: 'Plant a Tree',
    tasks: 'Focus Tasks',
    habits: 'Daily Habits',
    forest: 'My Forest',
    screentime: 'Screen Time & Timeline',
    stats: 'Statistics & Insights',
    journal: 'Focus Journal',
    achievements: 'Achievements',
    shop: 'Tree & Land Shop',
    challenges: 'Focus Challenges',
    mindful: 'Mindful Space',
    guard: 'Deep Focus & Time Guard',
    settings: 'Settings',
  },
  common: {
    cancel: 'Cancel',
    confirm: 'Confirm',
    delete: 'Delete',
    save: 'Save',
    done: 'Done',
    retry: 'Retry',
    loading: 'Loading view...',
    language: 'Language',
    theme: 'Theme',
    darkTheme: 'Dark Emerald',
    lightTheme: 'Classic Light',
    exportCsv: 'Export CSV',
    add: 'Add',
    search: 'Search',
    all: 'All',
    today: 'Today',
    week: 'Last 7 Days',
    month: 'Month',
    year: 'Year',
    allTime: 'All Time',
    pause: 'Pause',
    resume: 'Resume',
    clear: 'Clear',
  },
  settings: {
    appearanceHeading: 'Appearance & Focus Rules',
    themeDesc: 'Switch between dark emerald and classic light sage',
    langDesc: 'English, Français, or العربية (RTL layout)',
    strictMode: 'Strict Mode (Disable Pause)',
    strictModeDesc: 'Hide the pause button during active focus sessions',
    autoFocus: 'Auto-Focus After Break',
    autoFocusDesc: 'Automatically start the next tree when a break finishes',
    screenTime: 'Screen Time & Tab Tracking',
    screenTimeDesc: 'Track time spent per Windows app and browser tab locally',
    soundEffects: 'Sound Effects',
    soundEffectsDesc: 'Play gentle chimes when planting, warning, or completing',
    notifications: 'Desktop Notifications',
    notificationsDesc: 'Show Windows notifications for completions and warnings',
    minimizeToTray: 'Minimize to System Tray',
    minimizeToTrayDesc: 'Keep Forest running in the background when closing window',
    launchAtStartup: 'Launch at Windows Startup',
    launchAtStartupDesc: 'Open Forest automatically when you sign in',
    dailyGoal: 'Daily Focus Goal',
    dailyGoalDesc: 'Target focus minutes shown in the top bar',
    breakDuration: 'Break Duration',
    breakDurationDesc: 'Minutes to rest after planting a tree',
    minutes: 'min',
    tagsHeading: 'Focus Tags',
    newTagPlaceholder: 'New tag name (e.g. Exam Prep)',
    addTag: 'Add Tag',
    backupHeading: 'Local Data & Backup',
    backupDesc: 'Everything is stored offline on your PC. Export a JSON backup anytime to keep your forest safe.',
    exportJson: 'Export Backup JSON',
    exportSessionsCsv: 'Export Sessions CSV',
    importJson: 'Import Backup JSON',
    resetData: 'Reset Data',
    resetConfirmTitle: 'Reset all local data?',
    resetConfirmDesc: 'This clears your saved forest history, coins, habits, tasks, and screen time logs back to defaults. Export a JSON backup first if you want to keep a copy.',
    resetDone: 'Local data reset.',
    exportedJson: 'Backup exported successfully.',
    exportedCsv: 'Sessions CSV exported.',
    restoredJson: 'Backup restored successfully.',
  },
  timer: {
    countdown: 'Countdown',
    stopwatch: 'Stopwatch',
    deepFocus: 'Deep Focus',
    sounds: 'Sounds',
    soundMixer: 'Ambient Soundscape Mixer',
    locked: 'Locked',
    restBreak: 'Rest Break',
    breatheStretch: 'Breathe & stretch',
    pausedStatus: 'Paused',
    growingStatus: 'Growing',
    idleHint: 'Click tree to switch species',
    notePlaceholder: 'What are you focusing on?',
    plant: 'Plant',
    finishAndPlant: 'Finish & Plant',
    giveUp: 'Give Up',
    skipBreak: 'Skip Break',
    chooseTree: 'Choose Your Tree',
    selected: 'Selected',
    coins: 'coins',
    giveUpTitle: 'Give up on this tree?',
    giveUpDesc: 'Your tree will wither and stay in your forest as an honest record of this session.',
    keepFocusing: 'Keep Focusing',
    treePlanted: 'Tree Planted!',
    focusedFor: 'Focused for',
    earned: 'Earned',
    reflectionPlaceholder: 'Add a reflection note...',
    takeBreak: 'Take Break',
    treeWithered: 'Your tree withered',
    distractedReason: 'You stayed away from your allowed apps too long.',
    manualReason: 'Every journey has pauses. Try planting again when you are ready.',
    tryAgain: 'Try Again',
    switchedTo: 'Switched to',
    backToForest: 'Back to Forest',
    witherIn: 'Your tree will wither in',
  },
  screenTime: {
    activeTitle: 'Live Screen Time Tracking Active',
    pausedTitle: 'Screen Time Tracking Paused',
    idleHint: 'Polls active Windows app & browser tab titles locally every 5s',
    lastActive: 'Last active',
    logsTab: 'Activity Log',
    appsTab: 'Apps',
    sitesTab: 'Websites',
    tabsTab: 'Tabs',
    rulesTab: 'Rules',
    timelineTitle: "Today's 24-Hour Visual Timeline",
    timelineHint: 'Hover blocks for exact time, app & task • Auto-pauses when idle >2m',
    totalTracked: 'Total Tracked',
    productivityScore: 'Productivity Score',
    topApp: 'Top App',
    topSite: 'Top Website',
    timeQuality: 'Time Quality',
    productive: 'Productive',
    neutral: 'Neutral',
    distracting: 'Distracting',
    changeCategoryHint: 'Click badge to change category',
    logHeading: 'Activity Log (When • Where • What • Duration)',
    filterPlaceholder: 'Filter logs by app, website, or exact task title...',
    when: 'When',
    where: 'Where',
    inFocus: 'In Focus',
    emptyLogs: 'Your chronological activity log will appear here automatically as you switch between apps and browser tabs.',
    clearConfirmTitle: 'Clear screen time history?',
    clearConfirmDesc: 'This permanently removes all locally recorded app totals and chronological activity logs.',
  },
};

const FR: Dictionary = {
  dir: 'ltr',
  brandSub: 'PC hors ligne v3.0',
  offlineLabel: 'HORS LIGNE v3.0',
  trackerOn: 'Suivi écran actif',
  trackerPaused: 'Suivi écran en pause',
  nav: {
    timer: 'Planter',
    tasks: 'Tâches',
    habits: 'Habitudes',
    forest: 'Forêt',
    screentime: 'Temps d’écran',
    stats: 'Statistiques',
    journal: 'Journal',
    achievements: 'Succès',
    shop: 'Boutique',
    challenges: 'Défis',
    mindful: 'Espace calme',
    guard: 'Focus & Garde',
    settings: 'Paramètres',
  },
  titles: {
    timer: 'Planter un arbre',
    tasks: 'Tâches de focus',
    habits: 'Habitudes quotidiennes',
    forest: 'Ma forêt',
    screentime: 'Temps d’écran & chronologie',
    stats: 'Statistiques & tendances',
    journal: 'Journal de focus',
    achievements: 'Succès',
    shop: 'Boutique arbres & terres',
    challenges: 'Défis de focus',
    mindful: 'Espace de respiration',
    guard: 'Focus profond & horaires',
    settings: 'Paramètres',
  },
  common: {
    cancel: 'Annuler',
    confirm: 'Confirmer',
    delete: 'Supprimer',
    save: 'Enregistrer',
    done: 'Terminé',
    retry: 'Réessayer',
    loading: 'Chargement...',
    language: 'Langue',
    theme: 'Thème',
    darkTheme: 'Émeraude sombre',
    lightTheme: 'Clair classique',
    exportCsv: 'Exporter CSV',
    add: 'Ajouter',
    search: 'Rechercher',
    all: 'Tout',
    today: 'Aujourd’hui',
    week: '7 derniers jours',
    month: 'Mois',
    year: 'Année',
    allTime: 'Tout',
    pause: 'Pause',
    resume: 'Reprendre',
    clear: 'Effacer',
  },
  settings: {
    appearanceHeading: 'Apparence et règles de focus',
    themeDesc: 'Basculer entre émeraude sombre et sauge clair',
    langDesc: 'English, Français ou العربية (RTL)',
    strictMode: 'Mode strict (désactiver la pause)',
    strictModeDesc: 'Masquer le bouton pause pendant une session',
    autoFocus: 'Auto-focus après la pause',
    autoFocusDesc: 'Lancer automatiquement la session suivante après la pause',
    screenTime: 'Suivi du temps d’écran et onglets',
    screenTimeDesc: 'Suivre les applications Windows et onglets en local',
    soundEffects: 'Effets sonores',
    soundEffectsDesc: 'Jouer des sons discrets au début et à la fin',
    notifications: 'Notifications bureau',
    notificationsDesc: 'Afficher les notifications Windows',
    minimizeToTray: 'Réduire dans la zone de notification',
    minimizeToTrayDesc: 'Garder Forest actif en arrière-plan à la fermeture',
    launchAtStartup: 'Lancer au démarrage de Windows',
    launchAtStartupDesc: 'Ouvrir Forest automatiquement à la connexion',
    dailyGoal: 'Objectif quotidien',
    dailyGoalDesc: 'Minutes de focus affichées dans la barre supérieure',
    breakDuration: 'Durée de pause',
    breakDurationDesc: 'Minutes de repos après chaque session',
    minutes: 'min',
    tagsHeading: 'Étiquettes de focus',
    newTagPlaceholder: 'Nouvelle étiquette (ex. Révisions)',
    addTag: 'Ajouter',
    backupHeading: 'Données locales et sauvegarde',
    backupDesc: 'Toutes vos données restent hors ligne. Exportez une sauvegarde JSON à tout moment.',
    exportJson: 'Exporter JSON',
    exportSessionsCsv: 'Exporter sessions CSV',
    importJson: 'Importer JSON',
    resetData: 'Réinitialiser',
    resetConfirmTitle: 'Réinitialiser toutes les données ?',
    resetConfirmDesc: 'Cela efface l’historique local, les pièces, habitudes, tâches et journaux.',
    resetDone: 'Données réinitialisées.',
    exportedJson: 'Sauvegarde exportée.',
    exportedCsv: 'Sessions exportées en CSV.',
    restoredJson: 'Sauvegarde restaurée.',
  },
  timer: {
    countdown: 'Compte à rebours',
    stopwatch: 'Chronomètre',
    deepFocus: 'Focus profond',
    sounds: 'Sons',
    soundMixer: 'Mixeur d’ambiance',
    locked: 'Verrouillé',
    restBreak: 'Pause',
    breatheStretch: 'Respirez et détendez-vous',
    pausedStatus: 'En pause',
    growingStatus: 'En croissance',
    idleHint: 'Cliquez sur l’arbre pour changer d’espèce',
    notePlaceholder: 'Sur quoi travaillez-vous ?',
    plant: 'Planter',
    finishAndPlant: 'Terminer et planter',
    giveUp: 'Abandonner',
    skipBreak: 'Passer la pause',
    chooseTree: 'Choisir un arbre',
    selected: 'Sélectionné',
    coins: 'pièces',
    giveUpTitle: 'Abandonner cet arbre ?',
    giveUpDesc: 'Votre arbre va faner et restera dans votre forêt.',
    keepFocusing: 'Continuer',
    treePlanted: 'Arbre planté !',
    focusedFor: 'Durée de focus',
    earned: 'Gagné',
    reflectionPlaceholder: 'Ajouter une note...',
    takeBreak: 'Prendre une pause',
    treeWithered: 'Votre arbre a fané',
    distractedReason: 'Vous êtes resté trop longtemps hors des applications autorisées.',
    manualReason: 'Chaque parcours a des pauses. Réessayez quand vous êtes prêt.',
    tryAgain: 'Réessayer',
    switchedTo: 'Basculé vers',
    backToForest: 'Retour à Forest',
    witherIn: 'Votre arbre fanera dans',
  },
  screenTime: {
    activeTitle: 'Suivi en direct actif',
    pausedTitle: 'Suivi en pause',
    idleHint: 'Interroge l’application active et les onglets toutes les 5 s en local',
    lastActive: 'Dernière activité',
    logsTab: 'Journal',
    appsTab: 'Apps',
    sitesTab: 'Sites',
    tabsTab: 'Onglets',
    rulesTab: 'Règles',
    timelineTitle: 'Chronologie visuelle 24 h',
    timelineHint: 'Survolez un bloc pour voir l’heure, l’app et la tâche • Pause si inactif >2 min',
    totalTracked: 'Temps suivi',
    productivityScore: 'Score productivité',
    topApp: 'App principale',
    topSite: 'Site principal',
    timeQuality: 'Répartition',
    productive: 'Productif',
    neutral: 'Neutre',
    distracting: 'Distrayant',
    changeCategoryHint: 'Cliquez sur le badge pour changer',
    logHeading: 'Journal d’activité (Quand • Où • Quoi • Durée)',
    filterPlaceholder: 'Filtrer par app, site ou titre...',
    when: 'Quand',
    where: 'Où',
    inFocus: 'En focus',
    emptyLogs: 'Votre journal chronologique apparaîtra ici automatiquement.',
    clearConfirmTitle: 'Effacer l’historique d’écran ?',
    clearConfirmDesc: 'Supprime définitivement les totaux et journaux locaux.',
  },
};

const AR: Dictionary = {
  dir: 'rtl',
  brandSub: 'نسخة الحاسوب v3.0',
  offlineLabel: 'دون اتصال v3.0',
  trackerOn: 'تتبع الشاشة نشط',
  trackerPaused: 'تتبع الشاشة متوقف',
  nav: {
    timer: 'ازرع',
    tasks: 'المهام',
    habits: 'العادات',
    forest: 'الغابة',
    screentime: 'وقت الشاشة',
    stats: 'الإحصائيات',
    journal: 'اليوميات',
    achievements: 'الإنجازات',
    shop: 'المتجر',
    challenges: 'التحديات',
    mindful: 'مساحة الهدوء',
    guard: 'التركيز والحماية',
    settings: 'الإعدادات',
  },
  titles: {
    timer: 'ازرع شجرة',
    tasks: 'مهام التركيز',
    habits: 'العادات اليومية',
    forest: 'غابتي',
    screentime: 'وقت الشاشة والسجل الزمني',
    stats: 'الإحصائيات والتحليلات',
    journal: 'يوميات التركيز',
    achievements: 'الإنجازات',
    shop: 'متجر الأشجار والأراضي',
    challenges: 'تحديات التركيز',
    mindful: 'مساحة التنفس والراحة',
    guard: 'التركيز العميق والحماية',
    settings: 'الإعدادات',
  },
  common: {
    cancel: 'إلغاء',
    confirm: 'تأكيد',
    delete: 'حذف',
    save: 'حفظ',
    done: 'تم',
    retry: 'إعادة المحاولة',
    loading: 'جاري التحميل...',
    language: 'اللغة',
    theme: 'المظهر',
    darkTheme: 'زمردي داكن',
    lightTheme: 'فاتح كلاسيكي',
    exportCsv: 'تصدير CSV',
    add: 'إضافة',
    search: 'بحث',
    all: 'الكل',
    today: 'اليوم',
    week: 'آخر 7 أيام',
    month: 'الشهر',
    year: 'السنة',
    allTime: 'كل الوقت',
    pause: 'إيقاف مؤقت',
    resume: 'استئناف',
    clear: 'مسح',
  },
  settings: {
    appearanceHeading: 'المظهر وقواعد التركيز',
    themeDesc: 'التبديل بين الوضع الزمردي الداكن والفاتح الكلاسيكي',
    langDesc: 'العربية (من اليمين لليسار) أو الإنجليزية أو الفرنسية',
    strictMode: 'الوضع الصارم (تعطيل الإيقاف المؤقت)',
    strictModeDesc: 'إخفاء زر الإيقاف المؤقت أثناء جلسات التركيز',
    autoFocus: 'البدء التلقائي بعد الاستراحة',
    autoFocusDesc: 'بدء زراعة الشجرة التالية تلقائيًا عند انتهاء الاستراحة',
    screenTime: 'تتبع وقت الشاشة وتبويبات المتصفح',
    screenTimeDesc: 'تتبع الوقت المستغرق في التطبيقات والتبويبات محليًا دون إنترنت',
    soundEffects: 'المؤثرات الصوتية',
    soundEffectsDesc: 'تشغيل نغمات هادئة عند الزراعة أو التحذير أو الإكمال',
    notifications: 'إشعارات سطح المكتب',
    notificationsDesc: 'عرض إشعارات Windows عند إكمال الجلسة أو التبديل لتطبيق آخر',
    minimizeToTray: 'التصغير إلى شريط النظام',
    minimizeToTrayDesc: 'إبقاء التطبيق يعمل في الخلفية عند إغلاق النافذة',
    launchAtStartup: 'التشغيل مع بدء Windows',
    launchAtStartupDesc: 'فتح التطبيق تلقائيًا عند تسجيل الدخول',
    dailyGoal: 'هدف التركيز اليومي',
    dailyGoalDesc: 'عدد دقائق التركيز المستهدفة الظاهرة في الشريط العلوي',
    breakDuration: 'مدة الاستراحة',
    breakDurationDesc: 'عدد دقائق الراحة بعد إكمال الشجرة',
    minutes: 'دقيقة',
    tagsHeading: 'تصنيفات التركيز',
    newTagPlaceholder: 'اسم تصنيف جديد (مثال: مراجعة)',
    addTag: 'إضافة تصنيف',
    backupHeading: 'البيانات المحلية والنسخ الاحتياطي',
    backupDesc: 'تُحفظ جميع البيانات محليًا على جهازك. يمكنك تصدير نسخة JSON في أي وقت.',
    exportJson: 'تصدير نسخة JSON',
    exportSessionsCsv: 'تصدير الجلسات CSV',
    importJson: 'استيراد نسخة JSON',
    resetData: 'إعادة ضبط البيانات',
    resetConfirmTitle: 'هل تريد إعادة ضبط جميع البيانات المحلية؟',
    resetConfirmDesc: 'سيؤدي ذلك إلى حذف السجل المحلي والعملات والعادات والمهام وسجل وقت الشاشة والعودة للإعدادات الافتراضية.',
    resetDone: 'تمت إعادة ضبط البيانات المحلية.',
    exportedJson: 'تم تصدير النسخة الاحتياطية بنجاح.',
    exportedCsv: 'تم تصدير ملف الجلسات بنجاح.',
    restoredJson: 'تمت استعادة النسخة الاحتياطية بنجاح.',
  },
  timer: {
    countdown: 'عد تنازلي',
    stopwatch: 'ساعة إيقاف',
    deepFocus: 'التركيز العميق',
    sounds: 'الأصوات',
    soundMixer: 'مازج الأصوات الطبيعية',
    locked: 'مقفل',
    restBreak: 'استراحة',
    breatheStretch: 'تنفس واسترخِ قليلًا',
    pausedStatus: 'متوقف مؤقتًا',
    growingStatus: 'تنمو الآن',
    idleHint: 'اضغط على الشجرة لتغيير النوع',
    notePlaceholder: 'على ماذا تركز الآن؟',
    plant: 'ازرع',
    finishAndPlant: 'إنهاء وزراعة',
    giveUp: 'استسلام',
    skipBreak: 'تخطي الاستراحة',
    chooseTree: 'اختر شجرتك',
    selected: 'مختارة',
    coins: 'عملة',
    giveUpTitle: 'هل تريد التخلي عن هذه الشجرة؟',
    giveUpDesc: 'ستذبل الشجرة وتبقى في غابتك كسجل صريح لهذه الجلسة.',
    keepFocusing: 'واصل التركيز',
    treePlanted: 'تمت زراعة الشجرة!',
    focusedFor: 'ركزت لمدة',
    earned: 'ربحت',
    reflectionPlaceholder: 'أضف ملاحظة عن الجلسة...',
    takeBreak: 'خذ استراحة',
    treeWithered: 'لقد ذبلت شجرتك',
    distractedReason: 'ابتعدت عن التطبيقات المسموح بها لفترة طويلة.',
    manualReason: 'كل رحلة فيها توقفات. حاول الزراعة مرة أخرى عندما تكون مستعدًا.',
    tryAgain: 'حاول مرة أخرى',
    switchedTo: 'تم الانتقال إلى',
    backToForest: 'العودة إلى الغابة',
    witherIn: 'ستذبل شجرتك خلال',
  },
  screenTime: {
    activeTitle: 'التتبع المباشر لوقت الشاشة نشط',
    pausedTitle: 'تم إيقاف تتبع وقت الشاشة مؤقتًا',
    idleHint: 'يسجل التطبيق النشط وعناوين تبويبات المتصفح محليًا كل 5 ثوانٍ',
    lastActive: 'آخر نشاط',
    logsTab: 'السجل',
    appsTab: 'التطبيقات',
    sitesTab: 'المواقع',
    tabsTab: 'التبويبات',
    rulesTab: 'القواعد',
    timelineTitle: 'الخط الزمني المرئي لليوم (24 ساعة)',
    timelineHint: 'مرّر فوق أي جزء لعرض الوقت والتطبيق والمهمة • يتوقف تلقائيًا عند الخمول لأكثر من دقيقتين',
    totalTracked: 'إجمالي الوقت',
    productivityScore: 'معدل الإنتاجية',
    topApp: 'أكثر تطبيق استخدامًا',
    topSite: 'أكثر موقع استخدامًا',
    timeQuality: 'جودة الوقت',
    productive: 'إنتاجي',
    neutral: 'محايد',
    distracting: 'مشتّت',
    changeCategoryHint: 'اضغط على الشارة لتغيير التصنيف',
    logHeading: 'سجل النشاط (الوقت • المكان • المهمة • المدة)',
    filterPlaceholder: 'ابحث في السجل حسب التطبيق أو الموقع أو العنوان...',
    when: 'الوقت',
    where: 'المكان',
    inFocus: 'أثناء التركيز',
    emptyLogs: 'سيظهر سجل نشاطك الزمني هنا تلقائيًا عند التنقل بين التطبيقات والتبويبات.',
    clearConfirmTitle: 'مسح سجل وقت الشاشة؟',
    clearConfirmDesc: 'سيتم حذف جميع إحصائيات التطبيقات وسجل النشاط الزمني نهائيًا.',
  },
};

const DICTS: Record<Language, Dictionary> = { en: EN, fr: FR, ar: AR };

export function getDictionary(lang: Language): Dictionary {
  return DICTS[lang] ?? EN;
}

export function applyDocumentLocale(lang: Language): void {
  const dict = getDictionary(lang);
  document.documentElement.lang = lang;
  document.documentElement.dir = dict.dir;
}

export function formatLocalDateTime(iso: string, lang: Language): string {
  return new Date(iso).toLocaleString(lang === 'ar' ? 'ar' : lang === 'fr' ? 'fr-FR' : 'en-US');
}

export function formatLocalTime(iso: string, lang: Language): string {
  return new Date(iso).toLocaleTimeString(lang === 'ar' ? 'ar' : lang === 'fr' ? 'fr-FR' : 'en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}
