import { getLocales } from 'expo-localization';
import { I18n } from 'i18n-js';
import { I18nManager } from 'react-native';

// Translations
const en = {
  common: {
    ok: 'OK',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    edit: 'Edit',
    back: 'Back',
    next: 'Next',
    done: 'Done',
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    close: 'Close',
    add: 'Add',
  },
  home: {
    title: 'Library',
    emptyState: 'No anime in your library yet.\nTap + to add your first anime.',
    searchPlaceholder: 'Search library...',
  },
  details: {
    seasons: 'Seasons',
    episodes: 'Episodes',
    noSeasons: 'No seasons added yet.',
    noEpisodes: 'No episodes available.',
    description: 'Description',
    playNext: 'Play Next',
    watched: 'Watched',
  },
  player: {
    loadingVideo: 'Loading video...',
    errorVideo: 'Cannot play this video.',
  },
  forms: {
    addAnimeTitle: 'New Anime',
    addSeasonTitle: 'New Season',
    addEpisodeTitle: 'New Episode',
    animeName: 'Anime Name',
    animeDesc: 'Arabic Description',
    coverUrl: 'Cover Image URL',
    seasonTitle: 'Season Title (e.g., Season 1)',
    seasonOrder: 'Season Order',
    episodeNumber: 'Episode Number',
    episodeTitle: 'Episode Title (Optional)',
    videoUrl: 'Video URL (mp4, m3u8)',
    selectAnime: 'Select Anime',
    selectSeason: 'Select Season',
    validation: {
      required: 'This field is required',
      invalidUrl: 'Please enter a valid URL',
    },
  },
  settings: {
    title: 'Settings',
    appearance: 'Appearance',
    theme: 'Theme',
    language: 'Language',
    playback: 'Playback',
    autoPlay: 'Auto-play Next Episode',
    playbackSpeed: 'Default Speed',
    rtlMode: 'RTL Layout',
    about: 'About',
    version: 'Version',
  },
  themes: {
    light: 'Light',
    dark: 'Dark',
    system: 'System',
  },
};

const ar = {
  common: {
    ok: 'موافق',
    cancel: 'إلغاء',
    save: 'حفظ',
    delete: 'حذف',
    edit: 'تعديل',
    back: 'رجوع',
    next: 'التالي',
    done: 'تم',
    loading: 'جاري التحميل...',
    error: 'خطأ',
    success: 'تم بنجاح',
    close: 'إغلاق',
    add: 'إضافة',
  },
  home: {
    title: 'مكتبتي',
    emptyState: 'لا يوجد أنمي في مكتبتك بعد.\nاضغط + لإضافة أول أنمي.',
    searchPlaceholder: 'بحث في المكتبة...',
  },
  details: {
    seasons: 'المواسم',
    episodes: 'الحلقات',
    noSeasons: 'لم تتم إضافة مواسم بعد.',
    noEpisodes: 'لا توجد حلقات متاحة.',
    description: 'القصة',
    playNext: 'تشغيل التالي',
    watched: 'تمت المشاهدة',
  },
  player: {
    loadingVideo: 'جاري تحميل الفيديو...',
    errorVideo: 'تعذر تشغيل الفيديو.',
  },
  forms: {
    addAnimeTitle: 'أنمي جديد',
    addSeasonTitle: 'موسم جديد',
    addEpisodeTitle: 'حلقة جديدة',
    animeName: 'اسم الأنمي',
    animeDesc: 'قصة الأنمي (بالعربية)',
    coverUrl: 'رابط صورة الغلاف',
    seasonTitle: 'عنوان الموسم (مثال: الموسم 1)',
    seasonOrder: 'ترتيب الموسم',
    episodeNumber: 'رقم الحلقة',
    episodeTitle: 'عنوان الحلقة (اختياري)',
    videoUrl: 'رابط الفيديو (mp4, m3u8)',
    selectAnime: 'اختر الأنمي',
    selectSeason: 'اختر الموسم',
    validation: {
      required: 'هذا الحقل مطلوب',
      invalidUrl: 'يرجى إدخال رابط صحيح',
    },
  },
  settings: {
    title: 'الإعدادات',
    appearance: 'المظهر',
    theme: 'السمة',
    language: 'اللغة',
    playback: 'التشغيل',
    autoPlay: 'تشغيل الحلقة التالية تلقائياً',
    playbackSpeed: 'السرعة الافتراضية',
    rtlMode: 'تخطيط من اليمين لليسار',
    about: 'حول التطبيق',
    version: 'الإصدار',
  },
  themes: {
    light: 'فاتح',
    dark: 'داكن',
    system: 'النظام',
  },
};

// Initialize I18n
const i18n = new I18n({
  en,
  ar,
});

// Set default locale based on device or fallback to Arabic given the app nature
const deviceLocale = getLocales()[0]?.languageCode ?? 'ar';
i18n.locale = deviceLocale;
i18n.enableFallback = true;

export const toggleRTL = (isRTL: boolean) => {
  if (I18nManager.isRTL !== isRTL) {
    I18nManager.allowRTL(isRTL);
    I18nManager.forceRTL(isRTL);
    // Note: In a real app, you might need to reload the app via Updates.reloadAsync() for full effect
  }
};

export const translate = (key: string, options?: any) => i18n.t(key, options);

export default i18n;
