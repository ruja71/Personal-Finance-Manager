    export type ID = string

    export type TransType = 'PRIHOD' | 'RASHOD'

    export type Recurrence = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY'

    export type Transaction = {
      id: ID
      type: TransType
      amountRsd: number
      date: string
      category: string
      description?: string
      note?: string
      tags?: string[]
      archived?: boolean
    }

    export type Budget = {
      id: ID
      month: number
      year: number
      category: string
      limitRsd: number
    }

    export type SavingsGoal = {
      id: ID
      name: string
      targetAmountRsd: number
      targetDate: string
      currentAmountRsd: number
    }

export type Recurring = {
  id: ID
  prototype_json: string
  recurrence: Recurrence
  nextRun: string
  active: boolean
}

export type Settings = {
  lang: 'sr' | 'en' | 'de' | 'ru' | 'es' | 'fr' | 'it' | 'pt' | 'zh' | 'ja' | 'ko' | 'ar' | 'tr' | 'pl'
  currency: 'RSD' | 'EUR' | 'USD'
  ratesEur: number
  ratesUsd: number
  theme: 'light' | 'dark'
  encryption: boolean
  sessionTimeoutMin: number
  pinHash?: string
  pinSalt?: string
  passwordHash?: string
  passwordSalt?: string
  integrityHash?: string
}

export type BackupData = {
  transactions: Transaction[]
  budgets: Budget[]
  goals: SavingsGoal[]
  settings: Settings | null
  createdAt: string
  version: string
  integrityHash?: string
}
