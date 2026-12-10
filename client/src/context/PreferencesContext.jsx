import { createContext, useContext, useEffect, useMemo, useState } from "react";

const PreferencesContext = createContext(null);

const COPY = {
  en: {
    home: "Home",
    track: "Track a booking",
    services: "Services",
    bookings: "My bookings",
    wallet: "Wallet",
    dashboard: "Dashboard",
    jobs: "Jobs",
    profile: "My profile",
    providers: "Providers",
    users: "Users",
    payments: "Payments",
    reviews: "Reviews",
    notifications: "Notifications",
    login: "Login",
    signup: "Get started",
    logout: "Logout",
    account: "Account",
    theme: "Toggle theme",
    language: "Switch language",
    heroTop: "A more considered way to get things done",
    heroFirst: "Everyday Help.",
    heroSecond: "One Smarter Place.",
    heroDescription: "Book trusted home and health services, follow each booking through its full status history, and pay securely with Sahulat Wallet.",
    browseServices: "Explore services",
    categoriesTitle: "The right help,",
    categoriesAccent: "without the runaround.",
    howTitle: "Clear at every step.",
    whyTitle: "Built around",
    whyAccent: "peace of mind.",
    featuredTitle: "Verified professionals",
    signInToBrowse: "Sign in to browse verified providers available through Sahulat.",
    searchPlaceholder: "What do you need help with?",
    search: "Search",
    trackingTitle: "Your booking,",
    trackingAccent: "in view.",
  },
  ur: {
    home: "صفحہ اول",
    track: "بکنگ ٹریک کریں",
    services: "سروسز",
    bookings: "میری بکنگز",
    wallet: "والیٹ",
    dashboard: "ڈیش بورڈ",
    jobs: "کام",
    profile: "میرا پروفائل",
    providers: "سروس فراہم کرنے والے",
    users: "صارفین",
    payments: "ادائیگیاں",
    reviews: "جائزے",
    notifications: "اطلاعات",
    login: "لاگ اِن",
    signup: "اکاؤنٹ بنائیں",
    logout: "لاگ آؤٹ",
    account: "اکاؤنٹ",
    theme: "تھیم تبدیل کریں",
    language: "زبان تبدیل کریں",
    heroTop: "روزمرہ کاموں کا آسان اور بہتر طریقہ",
    heroFirst: "روزمرہ مدد۔",
    heroSecond: "ایک بہتر جگہ۔",
    heroDescription: "گھر اور صحت کی قابلِ اعتماد سروسز بک کریں، ہر مرحلے کی اپ ڈیٹ دیکھیں اور سہولت والیٹ سے محفوظ ادائیگی کریں۔",
    browseServices: "سروسز دیکھیں",
    categoriesTitle: "درست مدد،",
    categoriesAccent: "بغیر کسی پریشانی کے۔",
    howTitle: "ہر مرحلہ واضح۔",
    whyTitle: "آپ کے اطمینان",
    whyAccent: "کو مدِنظر رکھ کر۔",
    featuredTitle: "تصدیق شدہ ماہرین",
    signInToBrowse: "سہولت پر دستیاب تصدیق شدہ ماہرین دیکھنے کے لیے لاگ اِن کریں۔",
    searchPlaceholder: "آپ کو کس کام میں مدد چاہیے؟",
    search: "تلاش",
    trackingTitle: "اپنی بکنگ",
    trackingAccent: "دیکھیں۔",
  },
};

const readStoredValue = (key, fallback, allowed) => {
  try {
    const value = localStorage.getItem(key);
    return allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
};

export function PreferencesProvider({ children }) {
  const [theme, setTheme] = useState(() => readStoredValue("sahulat-theme", "dark", ["dark", "light"]));
  const [language, setLanguage] = useState(() => readStoredValue("sahulat-language", "en", ["en", "ur"]));

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem("sahulat-theme", theme);
    } catch {
      // Theme still applies for this session when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ur" ? "rtl" : "ltr";
    try {
      localStorage.setItem("sahulat-language", language);
    } catch {
      // Language still applies for this session when storage is unavailable.
    }
  }, [language]);

  const value = useMemo(() => ({
    theme,
    language,
    toggleTheme: () => setTheme((current) => current === "dark" ? "light" : "dark"),
    toggleLanguage: () => setLanguage((current) => current === "en" ? "ur" : "en"),
    t: (key) => COPY[language][key] || key,
  }), [theme, language]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export const usePreferences = () => useContext(PreferencesContext);
