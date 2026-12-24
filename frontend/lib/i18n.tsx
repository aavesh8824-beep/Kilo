"use client"

import { createContext, useContext, useEffect, useState } from "react"

export type LanguageCode = "en" | "hi" | "es" | "ar" | "fr" | "de"

export const LANGUAGES: Array<{ code: LanguageCode; label: string; dir?: "rtl" }> = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "es", label: "Español" },
  { code: "ar", label: "العربية", dir: "rtl" },
  { code: "fr", label: "Français" },
  { code: "de", label: "Deutsch" },
]

type TranslationMap = {
  workforce: string
  pricing: string
  roi: string
  signIn: string
  dashboard: string
  billing: string
  settings: string
  analyzeCta: string
  pricingTitle: string
  pricingSubtitle: string
  monthly: string
  annual: string
  launchBanner: string
  getStarted: string
  settingsTitle: string
  securityCenter: string
  languageLabel: string
  changePassword: string
  revokeSessions: string
  paymentStatus: string
  billingTitle: string
}

const DICTIONARY: Record<LanguageCode, TranslationMap> = {
  en: {
    workforce: "Workforce",
    pricing: "Pricing",
    roi: "ROI",
    signIn: "Sign In",
    dashboard: "Dashboard",
    billing: "Billing",
    settings: "Settings",
    analyzeCta: "Analyze My Business",
    pricingTitle: "Simple, Transparent USD Pricing",
    pricingSubtitle: "Full AI workforce billed in USD — 4 to 20 agents for less than competitors charge for one.",
    monthly: "Monthly",
    annual: "Annual",
    launchBanner: "Competitors charge $1,500+ for 1 agent — get 4–20 agents starting at $1,999/mo",
    getStarted: "Get Started",
    settingsTitle: "Workspace & Security Settings",
    securityCenter: "Security Center",
    languageLabel: "Interface Language",
    changePassword: "Change Password",
    revokeSessions: "Revoke All Active Sessions",
    paymentStatus: "USD Payment Integrations",
    billingTitle: "Billing & USD Checkout",
  },
  hi: {
    workforce: "वर्कफ़ोर्स",
    pricing: "प्राइसिंग",
    roi: "ROI",
    signIn: "लॉगिन",
    dashboard: "डैशबोर्ड",
    billing: "बिलिंग",
    settings: "सेटिंग्स",
    analyzeCta: "बिज़नेस एनालाइज़ करें",
    pricingTitle: "सरल और पारदर्शी USD प्राइसिंग",
    pricingSubtitle: "सभी प्लान USD ($) में — जहाँ कॉम्पिटिटर 1 एजेंट $1,500 में देते हैं, यहाँ 4–20 एजेंट्स पाएँ।",
    monthly: "महीना",
    annual: "साल",
    launchBanner: "1 एजेंट की कीमत में पूरी AI टीम — $1,999/माह (4 एजेंट्स) से शुरू",
    getStarted: "शुरू करें",
    settingsTitle: "वर्कस्पेस और सिक्योरिटी सेटिंग्स",
    securityCenter: "सिक्योरिटी सेंटर",
    languageLabel: "भाषा चुनें",
    changePassword: "पासवर्ड बदलें",
    revokeSessions: "सभी एक्टिव सेशन लॉगआउट करें",
    paymentStatus: "USD पेमेंट इंटीग्रेशन्स",
    billingTitle: "बिलिंग और USD चेकआउट",
  },
  es: {
    workforce: "Equipo IA",
    pricing: "Precios",
    roi: "ROI",
    signIn: "Iniciar sesión",
    dashboard: "Panel",
    billing: "Facturación",
    settings: "Ajustes",
    analyzeCta: "Analizar mi negocio",
    pricingTitle: "Precios simples y transparentes en USD",
    pricingSubtitle: "Equipo completo de IA en USD: 4 a 20 agentes.",
    monthly: "Mensual",
    annual: "Anual",
    launchBanner: "4–20 agentes desde $1,999/mes USD",
    getStarted: "Comenzar",
    settingsTitle: "Configuración y Seguridad",
    securityCenter: "Centro de Seguridad",
    languageLabel: "Idioma de la interfaz",
    changePassword: "Cambiar contraseña",
    revokeSessions: "Cerrar todas las sesiones",
    paymentStatus: "Integraciones de pago en USD",
    billingTitle: "Facturación y pago en USD",
  },
  ar: {
    workforce: "فريق الذكاء",
    pricing: "الأسعار",
    roi: "العائد",
    signIn: "تسجيل الدخول",
    dashboard: "لوحة التحكم",
    billing: "الفواتير",
    settings: "الإعدادات",
    analyzeCta: "حلّل عملي الآن",
    pricingTitle: "أسعار واضحة بالدولار الأمريكي",
    pricingSubtitle: "فريق ذكاء اصطناعي متكامل بالدولار — من 4 إلى 20 وكيلاً.",
    monthly: "شهري",
    annual: "سنوي",
    launchBanner: "من 4 إلى 20 وكيلاً ابتداءً من $1,999 شهرياً",
    getStarted: "ابدأ الآن",
    settingsTitle: "إعدادات مساحة العمل والأمان",
    securityCenter: "مركز الأمان",
    languageLabel: "لغة الواجهة",
    changePassword: "تغيير كلمة المرور",
    revokeSessions: "إنهاء جميع الجلسات النشطة",
    paymentStatus: "بوابات الدفع بالدولار",
    billingTitle: "الفواتير والدفع بالدولار",
  },
  fr: {
    workforce: "Équipe IA",
    pricing: "Tarifs",
    roi: "ROI",
    signIn: "Connexion",
    dashboard: "Tableau",
    billing: "Facturation",
    settings: "Paramètres",
    analyzeCta: "Analyser mon site",
    pricingTitle: "Tarification USD simple et transparente",
    pricingSubtitle: "4 à 20 agents IA facturés en USD.",
    monthly: "Mensuel",
    annual: "Annuel",
    launchBanner: "4 à 20 agents dès $1,999/mois USD",
    getStarted: "Commencer",
    settingsTitle: "Paramètres & Sécurité",
    securityCenter: "Centre de Sécurité",
    languageLabel: "Langue de l’interface",
    changePassword: "Changer le mot de passe",
    revokeSessions: "Révoquer toutes les sessions",
    paymentStatus: "Paiements USD",
    billingTitle: "Facturation & paiement USD",
  },
  de: {
    workforce: "KI-Team",
    pricing: "Preise",
    roi: "ROI",
    signIn: "Anmelden",
    dashboard: "Dashboard",
    billing: "Abrechnung",
    settings: "Einstellungen",
    analyzeCta: "Website analysieren",
    pricingTitle: "Einfache, transparente USD-Preise",
    pricingSubtitle: "4 bis 20 KI-Agenten in USD abgerechnet.",
    monthly: "Monatlich",
    annual: "Jährlich",
    launchBanner: "4–20 KI-Agenten ab $1,999/Monat USD",
    getStarted: "Jetzt starten",
    settingsTitle: "Workspace- & Sicherheitseinstellungen",
    securityCenter: "Sicherheitszentrum",
    languageLabel: "Sprache",
    changePassword: "Passwort ändern",
    revokeSessions: "Alle Sitzungen beenden",
    paymentStatus: "USD-Zahlungsanbieter",
    billingTitle: "Abrechnung & USD-Checkout",
  },
}

interface I18nContextValue {
  lang: LanguageCode
  setLang: (code: LanguageCode) => void
  t: TranslationMap
}

const I18nContext = createContext<I18nContextValue>({
  lang: "en",
  setLang: () => undefined,
  t: DICTIONARY.en,
})

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<LanguageCode>("en")

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("growthai_lang") as LanguageCode | null
      if (saved && saved in DICTIONARY) {
        setLangState(saved)
      }
    } catch {
      // ignore storage errors
    }
  }, [])

  useEffect(() => {
    const meta = LANGUAGES.find((item) => item.code === lang)
    document.documentElement.lang = lang
    document.documentElement.dir = meta?.dir === "rtl" ? "rtl" : "ltr"
  }, [lang])

  function setLang(code: LanguageCode) {
    setLangState(code)
    try {
      window.localStorage.setItem("growthai_lang", code)
    } catch {
      // ignore storage errors
    }
  }

  return (
    <I18nContext.Provider value={{ lang, setLang, t: DICTIONARY[lang] }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  return useContext(I18nContext)
}
