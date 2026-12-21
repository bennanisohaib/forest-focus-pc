import type { Language } from '../types/forest';

export interface ViewStrings {
  tasks: {
    active: string;
    completed: string;
    rewardPerTask: string;
    coinsVal: string;
    placeholder: string;
    high: string;
    medium: string;
    low: string;
    pomEst: string;
    addTask: string;
    empty: string;
    focusBtn: string;
  };
  habits: {
    heading: string;
    placeholder: string;
    perWeek: string;
    addHabit: string;
    empty: string;
    thisWeek: string;
    total: string;
    doneToday: string;
    checkIn: string;
  };
  forest: {
    allTags: string;
    showDead: string;
    hideDead: string;
    focusTime: string;
    planted: string;
    withered: string;
    coinsEarned: string;
    landStyle: string;
    wildlife: string;
    emptyTitle: string;
    emptyDesc: string;
    statusHealthy: string;
    statusWithered: string;
    duration: string;
    date: string;
    tag: string;
    noteLabel: string;
    deleteEntry: string;
    saveNote: string;
  };
  stats: {
    allTimeSessions: string;
    totalFocusTime: string;
    completedSessions: string;
    successRate: string;
    streak: string;
    peakHour: string;
    avgSession: string;
    topTag: string;
    tasksDone: string;
    distribution: string;
    tagBreakdown: string;
    noCompleted: string;
    timeline: string;
    searchPlaceholder: string;
    noMatch: string;
  };
  journal: {
    searchPlaceholder: string;
    allTags: string;
    emptyTitle: string;
    emptyDesc: string;
    notePlaceholder: string;
  };
  achievements: {
    unlocked: string;
    claimed: string;
    claim: string;
    reward: string;
    categories: Record<string, string>;
  };
  shop: {
    trees: string;
    lands: string;
    sounds: string;
    coinsAvailable: string;
    equipped: string;
    equip: string;
    activeLand: string;
    useLand: string;
    owned: string;
    coins: string;
  };
  challenges: {
    dailyTitle: string;
    dailyDesc: string;
    monthlyTitle: string;
    monthlyDesc: string;
    claimed: string;
    claimReward: string;
    inProgress: string;
  };
  mindful: {
    title: string;
    subtitle: string;
    ready: string;
    inhale: string;
    hold: string;
    exhale: string;
    pauseSession: string;
    startBreathing: string;
    layeredSounds: string;
    unlockInShop: string;
  };
  guard: {
    allowlistTitle: string;
    allowlistDesc: string;
    scanApps: string;
    scanning: string;
    graceTitle: string;
    graceDesc: string;
    processPlaceholder: string;
    addBtn: string;
    openApps: string;
    schedulesTitle: string;
    schedulesDesc: string;
    days: string;
    guarded: string;
    newRule: string;
    rulePlaceholder: string;
    blockedPlaceholder: string;
    createRule: string;
  };
  updates: {
    heading: string;
    desc: string;
    repoPlaceholder: string;
    checkBtn: string;
    checking: string;
    currentVersion: string;
    upToDate: string;
    updateAvailable: string;
    openRelease: string;
  };
}

const EN: ViewStrings = {
  tasks: {
    active: 'Active Tasks',
    completed: 'Completed',
    rewardPerTask: 'Reward per Task',
    coinsVal: '+8 coins',
    placeholder: 'Add a focus task (e.g. Finish chapter 4 summary)...',
    high: 'High',
    medium: 'Medium',
    low: 'Low',
    pomEst: 'pom est.',
    addTask: 'Add Task',
    empty: 'No tasks yet — add tasks above and click Focus to start planting for that task.',
    focusBtn: 'Focus',
  },
  habits: {
    heading: 'Create New Habit',
    placeholder: 'Habit name (e.g. Study Math 30m, Exercise, Read)',
    perWeek: 'x / week',
    addHabit: 'Add Habit',
    empty: 'No habits yet — add your first habit above and earn +10 coins per check-in.',
    thisWeek: 'this week',
    total: 'total',
    doneToday: 'Done Today',
    checkIn: '+10 Check In',
  },
  forest: {
    allTags: 'All tags',
    showDead: 'Showing dead trees',
    hideDead: 'Dead trees hidden',
    focusTime: 'Focus Time',
    planted: 'Trees Planted',
    withered: 'Withered Trees',
    coinsEarned: 'Coins Earned',
    landStyle: 'Land Style',
    wildlife: 'Wildlife',
    emptyTitle: 'Your forest is waiting for its first seed',
    emptyDesc: 'Complete a focus session to grow your living diorama.',
    statusHealthy: 'Healthy',
    statusWithered: 'Withered',
    duration: 'Duration',
    date: 'Date',
    tag: 'Tag',
    noteLabel: 'Session Note',
    deleteEntry: 'Delete Entry',
    saveNote: 'Save Note',
  },
  stats: {
    allTimeSessions: 'All-time sessions',
    totalFocusTime: 'Total Focus Time',
    completedSessions: 'Completed Sessions',
    successRate: 'Success Rate',
    streak: 'Streak (Current / Best)',
    peakHour: 'PEAK FOCUS HOUR',
    avgSession: 'AVG SESSION',
    topTag: 'TOP FOCUS TAG',
    tasksDone: 'TASKS COMPLETED',
    distribution: 'Focus Distribution (minutes)',
    tagBreakdown: 'Tag Breakdown',
    noCompleted: 'No completed sessions in this period yet.',
    timeline: 'Focus Timeline',
    searchPlaceholder: 'Search notes, tags, or species...',
    noMatch: 'No sessions match this filter.',
  },
  journal: {
    searchPlaceholder: 'Search your focus reflections and session notes...',
    allTags: 'All tags',
    emptyTitle: 'No journal entries yet',
    emptyDesc: 'Add notes before or after planting trees to build your focus journal.',
    notePlaceholder: 'Write a reflection note for this session...',
  },
  achievements: {
    unlocked: 'unlocked',
    claimed: 'Claimed',
    claim: 'Claim',
    reward: 'Reward',
    categories: {
      All: 'All',
      Planting: 'Planting',
      Time: 'Time',
      Streaks: 'Streaks',
      'Deep Focus': 'Deep Focus',
      Collection: 'Collection',
      Mindful: 'Mindful',
      'Screen Time': 'Screen Time',
      Journal: 'Journal',
      Habits: 'Habits',
      Tasks: 'Tasks',
      Special: 'Special',
    },
  },
  shop: {
    trees: 'Trees',
    lands: 'Land Styles',
    sounds: 'Ambient Sounds',
    coinsAvailable: 'coins available',
    equipped: 'Equipped',
    equip: 'Equip',
    activeLand: 'Active Land',
    useLand: 'Use Land Style',
    owned: 'Owned',
    coins: 'coins',
  },
  challenges: {
    dailyTitle: 'Daily Missions',
    dailyDesc: 'Resets automatically at midnight local time',
    monthlyTitle: 'Monthly Focus Goals',
    monthlyDesc: 'Build consistency across the entire month',
    claimed: 'Claimed',
    claimReward: 'Claim Reward',
    inProgress: 'In Progress',
  },
  mindful: {
    title: 'Mindful Space',
    subtitle: 'A calm breathing and rest room between focus sessions',
    ready: 'Ready',
    inhale: 'Inhale',
    hold: 'Hold',
    exhale: 'Exhale',
    pauseSession: 'Pause Session',
    startBreathing: 'Start Breathing',
    layeredSounds: 'Layered Ambient Soundscapes',
    unlockInShop: 'Unlock in Shop',
  },
  guard: {
    allowlistTitle: 'Deep Focus App Allowlist',
    allowlistDesc: 'Only these apps are allowed during Deep Focus. Switching elsewhere starts a grace countdown.',
    scanApps: 'Scan Running Apps',
    scanning: 'Scanning...',
    graceTitle: 'Grace Period Before Tree Withers',
    graceDesc: 'Time allowed to return after switching away',
    processPlaceholder: 'Process name (e.g. Code, WINWORD, Obsidian)...',
    addBtn: 'Add',
    openApps: 'Currently open apps (click to add to Allowlist):',
    schedulesTitle: 'Time Guard Schedules',
    schedulesDesc: 'Get reminders outside focus sessions when opening guarded apps during scheduled hours.',
    days: 'Days',
    guarded: 'Guarded',
    newRule: 'Add New Time Guard Rule',
    rulePlaceholder: 'Rule name (e.g. Work Hours)',
    blockedPlaceholder: 'Guarded processes (comma separated: steam, Discord, chrome)',
    createRule: 'Create Rule',
  },
  updates: {
    heading: 'Updates from GitHub',
    desc: 'Check for newer releases on your GitHub repository without forcing any online connection.',
    repoPlaceholder: 'owner/repo (e.g. username/forest-focus-pc)',
    checkBtn: 'Check for Updates',
    checking: 'Checking...',
    currentVersion: 'Current version',
    upToDate: 'You are up to date.',
    updateAvailable: 'Update available',
    openRelease: 'Open Release Page',
  },
};

const FR: ViewStrings = {
  tasks: {
    active: 'Tâches actives',
    completed: 'Terminées',
    rewardPerTask: 'Récompense',
    coinsVal: '+8 pièces',
    placeholder: 'Ajouter une tâche (ex. Résumer le chapitre 4)...',
    high: 'Haute',
    medium: 'Moyenne',
    low: 'Basse',
    pomEst: 'pom est.',
    addTask: 'Ajouter',
    empty: 'Aucune tâche — ajoutez-en une et cliquez sur Focus pour planter.',
    focusBtn: 'Focus',
  },
  habits: {
    heading: 'Nouvelle habitude',
    placeholder: 'Nom de l’habitude (ex. Lire 20 min, Sport)',
    perWeek: 'x / sem.',
    addHabit: 'Ajouter',
    empty: 'Aucune habitude — ajoutez-en une pour gagner +10 pièces par validation.',
    thisWeek: 'cette semaine',
    total: 'total',
    doneToday: 'Fait aujourd’hui',
    checkIn: '+10 Valider',
  },
  forest: {
    allTags: 'Toutes les étiquettes',
    showDead: 'Arbres fanés visibles',
    hideDead: 'Arbres fanés masqués',
    focusTime: 'Temps de focus',
    planted: 'Arbres plantés',
    withered: 'Arbres fanés',
    coinsEarned: 'Pièces gagnées',
    landStyle: 'Style de terrain',
    wildlife: 'Faune',
    emptyTitle: 'Votre forêt attend sa première graine',
    emptyDesc: 'Terminez une session pour voir grandir votre diorama.',
    statusHealthy: 'Sain',
    statusWithered: 'Fané',
    duration: 'Durée',
    date: 'Date',
    tag: 'Étiquette',
    noteLabel: 'Note de session',
    deleteEntry: 'Supprimer',
    saveNote: 'Enregistrer',
  },
  stats: {
    allTimeSessions: 'Sessions totales',
    totalFocusTime: 'Temps total de focus',
    completedSessions: 'Sessions terminées',
    successRate: 'Taux de réussite',
    streak: 'Série (actuelle / max)',
    peakHour: 'HEURE DE PIC',
    avgSession: 'MOYENNE',
    topTag: 'ÉTIQUETTE PRINCIPALE',
    tasksDone: 'TÂCHES TERMINÉES',
    distribution: 'Distribution du focus (min)',
    tagBreakdown: 'Répartition par étiquette',
    noCompleted: 'Aucune session terminée sur cette période.',
    timeline: 'Chronologie',
    searchPlaceholder: 'Rechercher notes, étiquettes ou espèces...',
    noMatch: 'Aucune session ne correspond.',
  },
  journal: {
    searchPlaceholder: 'Rechercher dans vos notes de focus...',
    allTags: 'Toutes les étiquettes',
    emptyTitle: 'Aucune entrée de journal',
    emptyDesc: 'Ajoutez des notes à vos sessions pour bâtir votre journal.',
    notePlaceholder: 'Écrire une note de réflexion...',
  },
  achievements: {
    unlocked: 'débloqués',
    claimed: 'Récupéré',
    claim: 'Récupérer',
    reward: 'Récompense',
    categories: {
      All: 'Tout',
      Planting: 'Plantation',
      Time: 'Temps',
      Streaks: 'Séries',
      'Deep Focus': 'Focus profond',
      Collection: 'Collection',
      Mindful: 'Calme',
      'Screen Time': 'Temps d’écran',
      Journal: 'Journal',
      Habits: 'Habitudes',
      Tasks: 'Tâches',
      Special: 'Spécial',
    },
  },
  shop: {
    trees: 'Arbres',
    lands: 'Terrains',
    sounds: 'Sons d’ambiance',
    coinsAvailable: 'pièces disponibles',
    equipped: 'Équipé',
    equip: 'Équiper',
    activeLand: 'Terrain actif',
    useLand: 'Utiliser',
    owned: 'Possédé',
    coins: 'pièces',
  },
  challenges: {
    dailyTitle: 'Missions quotidiennes',
    dailyDesc: 'Réinitialisées automatiquement à minuit',
    monthlyTitle: 'Objectifs mensuels',
    monthlyDesc: 'Maintenez votre régularité tout le mois',
    claimed: 'Récupéré',
    claimReward: 'Récupérer',
    inProgress: 'En cours',
  },
  mindful: {
    title: 'Espace calme',
    subtitle: 'Respiration guidée et repos entre deux sessions',
    ready: 'Prêt',
    inhale: 'Inspirer',
    hold: 'Retenir',
    exhale: 'Expirer',
    pauseSession: 'Pause',
    startBreathing: 'Commencer',
    layeredSounds: 'Ambiances sonores superposables',
    unlockInShop: 'Débloquer dans la boutique',
  },
  guard: {
    allowlistTitle: 'Liste blanche Focus profond',
    allowlistDesc: 'Seules ces applications sont autorisées pendant le Focus profond.',
    scanApps: 'Scanner les apps actives',
    scanning: 'Analyse...',
    graceTitle: 'Délai avant que l’arbre fane',
    graceDesc: 'Temps accordé pour revenir vers une app autorisée',
    processPlaceholder: 'Nom du processus (ex. Code, WINWORD)...',
    addBtn: 'Ajouter',
    openApps: 'Applications ouvertes (cliquez pour ajouter) :',
    schedulesTitle: 'Horaires de protection',
    schedulesDesc: 'Rappels hors session lorsque vous ouvrez des apps surveillées.',
    days: 'Jours',
    guarded: 'Protégées',
    newRule: 'Ajouter une règle',
    rulePlaceholder: 'Nom (ex. Heures de travail)',
    blockedPlaceholder: 'Processus surveillés (steam, Discord, chrome)',
    createRule: 'Créer la règle',
  },
  updates: {
    heading: 'Mises à jour depuis GitHub',
    desc: 'Vérifier les nouvelles versions sur GitHub manuellement (reste hors ligne sinon).',
    repoPlaceholder: 'proprietaire/depot (ex. user/forest-focus-pc)',
    checkBtn: 'Vérifier les mises à jour',
    checking: 'Vérification...',
    currentVersion: 'Version actuelle',
    upToDate: 'Vous utilisez la dernière version.',
    updateAvailable: 'Mise à jour disponible',
    openRelease: 'Ouvrir la page de release',
  },
};

const AR: ViewStrings = {
  tasks: {
    active: 'المهام النشطة',
    completed: 'المكتملة',
    rewardPerTask: 'مكافأة المهمة',
    coinsVal: '+8 عملات',
    placeholder: 'أضف مهمة تركيز (مثال: إنهاء ملخص الفصل 4)...',
    high: 'عالية',
    medium: 'متوسطة',
    low: 'منخفضة',
    pomEst: 'جلسات متوقعة',
    addTask: 'إضافة مهمة',
    empty: 'لا توجد مهام بعد — أضف مهمة بالأعلى واضغط على تركيز لبدء زراعة شجرة لها.',
    focusBtn: 'تركيز',
  },
  habits: {
    heading: 'إضافة عادة جديدة',
    placeholder: 'اسم العادة (مثال: قراءة 20 دقيقة، رياضة، مراجعة)',
    perWeek: '× / أسبوع',
    addHabit: 'إضافة عادة',
    empty: 'لا توجد عادات بعد — أضف أول عادة بالأعلى واربح +10 عملات عند كل إنجاز.',
    thisWeek: 'هذا الأسبوع',
    total: 'الإجمالي',
    doneToday: 'تم اليوم',
    checkIn: '+10 تسجيل',
  },
  forest: {
    allTags: 'كل التصنيفات',
    showDead: 'الأشجار الذابلة ظاهرة',
    hideDead: 'الأشجار الذابلة مخفية',
    focusTime: 'وقت التركيز',
    planted: 'الأشجار المزروعة',
    withered: 'الأشجار الذابلة',
    coinsEarned: 'العملات المكتسبة',
    landStyle: 'نمط الأرض',
    wildlife: 'الحياة البرية',
    emptyTitle: 'غابتك بانتظار أول بذرة',
    emptyDesc: 'أكمل جلسة تركيز لتنمو غابتك الحيّة.',
    statusHealthy: 'سليمة',
    statusWithered: 'ذابلة',
    duration: 'المدة',
    date: 'التاريخ',
    tag: 'التصنيف',
    noteLabel: 'ملاحظة الجلسة',
    deleteEntry: 'حذف السجل',
    saveNote: 'حفظ الملاحظة',
  },
  stats: {
    allTimeSessions: 'إجمالي الجلسات',
    totalFocusTime: 'إجمالي وقت التركيز',
    completedSessions: 'الجلسات المكتملة',
    successRate: 'نسبة النجاح',
    streak: 'السلسلة (الحالية / الأفضل)',
    peakHour: 'ساعة الذروة',
    avgSession: 'متوسط الجلسة',
    topTag: 'أكثر تصنيف',
    tasksDone: 'المهام المنجزة',
    distribution: 'توزيع التركيز (دقائق)',
    tagBreakdown: 'توزيع التصنيفات',
    noCompleted: 'لا توجد جلسات مكتملة في هذه الفترة بعد.',
    timeline: 'الجدول الزمني للجلسات',
    searchPlaceholder: 'ابحث في الملاحظات أو التصنيفات أو الأشجار...',
    noMatch: 'لا توجد جلسات تطابق البحث.',
  },
  journal: {
    searchPlaceholder: 'ابحث في يوميات التركيز وملاحظات الجلسات...',
    allTags: 'كل التصنيفات',
    emptyTitle: 'لا توجد تدوينات بعد',
    emptyDesc: 'أضف ملاحظات قبل أو بعد زراعة الأشجار لبناء يومياتك.',
    notePlaceholder: 'اكتب ملاحظة عن هذه الجلسة...',
  },
  achievements: {
    unlocked: 'مفتوح',
    claimed: 'تم الاستلام',
    claim: 'استلام',
    reward: 'المكافأة',
    categories: {
      All: 'الكل',
      Planting: 'الزراعة',
      Time: 'الوقت',
      Streaks: 'السلاسل',
      'Deep Focus': 'التركيز العميق',
      Collection: 'المجموعة',
      Mindful: 'الهدوء',
      'Screen Time': 'وقت الشاشة',
      Journal: 'اليوميات',
      Habits: 'العادات',
      Tasks: 'المهام',
      Special: 'خاص',
    },
  },
  shop: {
    trees: 'الأشجار',
    lands: 'الأراضي',
    sounds: 'الأصوات المحيطية',
    coinsAvailable: 'عملة متاحة',
    equipped: 'مُفعّلة',
    equip: 'تفعيل',
    activeLand: 'الأرض النشطة',
    useLand: 'استخدام الأرض',
    owned: 'مملوكة',
    coins: 'عملة',
  },
  challenges: {
    dailyTitle: 'المهام اليومية',
    dailyDesc: 'تُجدد تلقائيًا عند منتصف الليل',
    monthlyTitle: 'الأهداف الشهرية',
    monthlyDesc: 'حافظ على استمراريتك طوال الشهر',
    claimed: 'تم الاستلام',
    claimReward: 'استلام المكافأة',
    inProgress: 'قيد التقدم',
  },
  mindful: {
    title: 'مساحة الهدوء',
    subtitle: 'غرفة تنفس هادئة واستراحة بين جلسات التركيز',
    ready: 'جاهز',
    inhale: 'شهيق',
    hold: 'احبس',
    exhale: 'زفير',
    pauseSession: 'إيقاف مؤقت',
    startBreathing: 'بدء التنفس',
    layeredSounds: 'أصوات طبيعية متداخلة',
    unlockInShop: 'افتح من المتجر',
  },
  guard: {
    allowlistTitle: 'التطبيقات المسموح بها في التركيز العميق',
    allowlistDesc: 'يُسمح فقط بهذه التطبيقات أثناء التركيز العميق. التبديل لغيرها يبدأ مهلة قبل ذبول الشجرة.',
    scanApps: 'فحص التطبيقات المفتوحة',
    scanning: 'جاري الفحص...',
    graceTitle: 'المهلة قبل ذبول الشجرة',
    graceDesc: 'الوقت المسموح للعودة إلى التطبيقات المسموح بها',
    processPlaceholder: 'اسم التطبيق (مثال: Code, WINWORD, Obsidian)...',
    addBtn: 'إضافة',
    openApps: 'التطبيقات المفتوحة حاليًا (اضغط للإضافة):',
    schedulesTitle: 'جداول الحماية الزمنية',
    schedulesDesc: 'تنبيهات خارج جلسات التركيز عند فتح التطبيقات المحددة.',
    days: 'الأيام',
    guarded: 'محمية',
    newRule: 'إضافة قاعدة جديدة',
    rulePlaceholder: 'اسم القاعدة (مثال: ساعات العمل)',
    blockedPlaceholder: 'التطبيقات المحمية (مثال: steam, Discord, chrome)',
    createRule: 'إنشاء القاعدة',
  },
  updates: {
    heading: 'التحديثات من GitHub',
    desc: 'تحقق من توفر إصدارات جديدة من مستودع GitHub يدويًا دون فرض اتصال دائم.',
    repoPlaceholder: 'المستخدم/المستودع (مثال: username/forest-focus-pc)',
    checkBtn: 'التحقق من التحديثات',
    checking: 'جاري التحقق...',
    currentVersion: 'الإصدار الحالي',
    upToDate: 'لديك أحدث إصدار.',
    updateAvailable: 'يتوفر تحديث جديد',
    openRelease: 'فتح صفحة الإصدار',
  },
};

const VIEW_DICTS: Record<Language, ViewStrings> = { en: EN, fr: FR, ar: AR };

export function getViewStrings(lang: Language): ViewStrings {
  return VIEW_DICTS[lang] ?? EN;
}
