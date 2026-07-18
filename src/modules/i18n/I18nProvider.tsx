import React, { createContext, useContext, useMemo, useState, useEffect } from 'react'
import sr from './sr'
import en from './en'
import de from './de'
import ru from './ru'
import es from './es'
import fr from './fr'
import it from './it'
import pt from './pt'
import zh from './zh'
import ja from './ja'
import ko from './ko'
import ar from './ar'
import tr from './tr'
import pl from './pl'

type Lang = 'sr' | 'en' | 'de' | 'ru' | 'es' | 'fr' | 'it' | 'pt' | 'zh' | 'ja' | 'ko' | 'ar' | 'tr' | 'pl'
type Dict = typeof sr

const dictionaries: Record<Lang, Dict> = { sr, en, de, ru, es, fr, it, pt, zh, ja, ko, ar, tr, pl }

const I18nCtx = createContext<{ t: Dict; lang: Lang; setLang: (l: Lang)=>void } | null>(null)

export const I18nProvider: React.FC<React.PropsWithChildren> = ({ children }) => {
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem('lang') as Lang) || 'en')
  useEffect(() => { localStorage.setItem('lang', lang) }, [lang])
  const t = useMemo(() => dictionaries[lang], [lang])
  return <I18nCtx.Provider value={{ t, lang, setLang }}>{children}</I18nCtx.Provider>
}

export const useI18n = () => {
  const ctx = useContext(I18nCtx)
  if (!ctx) throw new Error('I18nContext not available')
  return ctx
}
