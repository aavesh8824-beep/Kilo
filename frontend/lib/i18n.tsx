"use client"

import { createContext, useContext, useEffect, useState } from "react"

export type LanguageCode =
  | "en"
  | "ar"
  | "fr"
  | "ru"
  | "es"
  | "de"
  | "zh"
  | "hi"
  | "pt"
  | "ja"

// English (US) is primary default; Hindi is placed at #8 as requested.
export const LANGUAGES: Array<{ code: LanguageCode; label: string; dir?: "rtl" }> = [
  { code: "en", label: "English (US)" },
  { code: "ar", label: "العربية (UAE/Qatar)", dir: "rtl" },
  { code: "fr", label: "Français (Canada)" },
  { code: "ru", label: "Русский (Russia)" },
  { code: "es", label: "Español" },
  { code: "de", label: "Deutsch" },
  { code: "zh", label: "中文 (Chinese)" },
  { code: "hi", label: "हिन्दी (Hindi)" },
  { code: "pt", label: "Português" },
  { code: "ja", label: "日本語 (Japanese)" },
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
  ru: {
    workforce: "Команда ИИ",
    pricing: "Тарифы",
    roi: "ROI",
    signIn: "Войти",
    dashboard: "Панель",
    billing: "Оплата",
    settings: "Настройки",
    analyzeCta: "Анализ сайта",
    pricingTitle: "Прозрачные тарифы в USD",
    pricingSubtitle: "От 4 до 20 ИИ-агентов в одном рабочем пространстве.",
    monthly: "Месячно",
    annual: "Ежегодно",
    launchBanner: "4–20 ИИ-агентов от $1,999/мес USD",
    getStarted: "Начать",
    settingsTitle: "Настройки и безопасность",
    securityCenter: "Центр безопасности",
    languageLabel: "Язык интерфейса",
    changePassword: "Сменить пароль",
    revokeSessions: "Завершить все сессии",
    paymentStatus: "Платежи в USD",
    billingTitle: "Оплата и счета (USD)",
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
  zh: {
    workforce: "AI 团队",
    pricing: "价格",
    roi: "回报率",
    signIn: "登录",
    dashboard: "控制台",
    billing: "账单",
    settings: "设置",
    analyzeCta: "分析我的网站",
    pricingTitle: "简单透明的美元定价",
    pricingSubtitle: "4 到 20 位专业 AI 智能体，统一以美元计费。",
    monthly: "按月",
    annual: "按年",
    launchBanner: "4–20 位 AI 智能体，低至 $1,999/月 USD",
    getStarted: "立即开始",
    settingsTitle: "工作区与安全设置",
    securityCenter: "安全中心",
    languageLabel: "界面语言",
    changePassword: "修改密码",
    revokeSessions: "注销所有活跃会话",
    paymentStatus: "美元支付集成",
    billingTitle: "账单与美元结账",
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
    pricingSubtitle: "सभी प्लान USD ($) में — 4 से 20 AI एजेंट्स एक ही सिस्टम में।",
    monthly: "महीना",
    annual: "साल",
    launchBanner: "4–20 एजेंट्स $1,999/माह USD से शुरू",
    getStarted: "शुरू करें",
    settingsTitle: "वर्कस्पेस और सिक्योरिटी सेटिंग्स",
    securityCenter: "सिक्योरिटी सेंटर",
    languageLabel: "भाषा चुनें",
    changePassword: "पासवर्ड बदलें",
    revokeSessions: "सभी एक्टिव सेशन लॉगआउट करें",
    paymentStatus: "USD पेमेंट इंटीग्रेशन्स",
    billingTitle: "बिलिंग और USD चेकआउट",
  },
  pt: {
    workforce: "Equipe IA",
    pricing: "Preços",
    roi: "ROI",
    signIn: "Entrar",
    dashboard: "Painel",
    billing: "Faturamento",
    settings: "Configurações",
    analyzeCta: "Analisar meu site",
    pricingTitle: "Preços simples e transparentes em USD",
    pricingSubtitle: "4 a 20 agentes de IA cobrados em USD.",
    monthly: "Mensal",
    annual: "Anual",
    launchBanner: "4–20 agentes a partir de $1,999/mês USD",
    getStarted: "Começar",
    settingsTitle: "Workspace e Segurança",
    securityCenter: "Central de Segurança",
    languageLabel: "Idioma",
    changePassword: "Alterar senha",
    revokeSessions: "Encerrar todas as sessões",
    paymentStatus: "Pagamentos em USD",
    billingTitle: "Faturamento e checkout em USD",
  },
  ja: {
    workforce: "AI チーム",
    pricing: "料金",
    roi: "ROI",
    signIn: "ログイン",
    dashboard: "ダッシュボード",
    billing: "請求",
    settings: "設定",
    analyzeCta: "サイトを分析",
    pricingTitle: "シンプルな USD 料金プラン",
    pricingSubtitle: "4〜20 体の専門 AI エージェントを米ドルで提供。",
    monthly: "月額",
    annual: "年額",
    launchBanner: "4〜20 体の AI が月額 $1,999 USD から",
    getStarted: "始める",
    settingsTitle: "ワークスペースとセキュリティ",
    securityCenter: "セキュリティセンター",
    languageLabel: "表示言語",
    changePassword: "パスワード変更",
    revokeSessions: "全セッションを終了",
    paymentStatus: "USD 決済連携",
    billingTitle: "請求と USD チェックアウト",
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
