export const CATEGORIES = ['Еда', 'Транспорт', 'Дом', 'Другое', 'Коммуналка', 'Подписки']

const STORAGE_KEY = 'rashody.expenses.v1'
const BUDGET_STORAGE_PREFIX = 'rashody.budgets.v1.'

// Возвращает дату по местному времени в виде ГГГГ-ММ-ДД.
export function localDate(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

// Проверяет, что строка — настоящая дата в виде ГГГГ-ММ-ДД.
export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T12:00:00`)
  return !Number.isNaN(date.getTime()) && localDate(date) === value
}

// Переводит ввод в целые тенге; неверную сумму возвращает как null.
export function parseAmount(value) {
  const text = value.trim()
  if (!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(text)) return null
  const amount = Number(text.replace(/[ \u00a0\u202f]/g, ''))
  return Number.isSafeInteger(amount) && amount > 0 ? amount : null
}

// Пишет сумму с пробелами между тысячами и знаком тенге.
export function formatMoney(amount) {
  return `${amount < 0 ? '−' : ''}${String(Math.abs(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₸`
}

// Пишет дату в виде ДД.ММ.ГГГГ.
export function formatDate(value) {
  return value.split('-').reverse().join('.')
}

// Пишет название месяца и год по-русски.
export function formatMonth(date) {
  return new Intl.DateTimeFormat('ru', { month: 'long', year: 'numeric' }).format(date)
}

// Складывает суммы трат.
export function sumAmounts(expenses) {
  return expenses.reduce((sum, item) => sum + item.amount, 0)
}

// Читает траты из браузера; при повреждённых данных сообщает, что читать нельзя.
export function loadExpenses() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    const saved = raw === null ? [] : JSON.parse(raw)
    const ids = new Set()
    let sum = 0
    const isCorrect = Array.isArray(saved) && saved.every((item) => {
      if (!item || typeof item.id !== 'string' || !item.id || ids.has(item.id) ||
          !Number.isSafeInteger(item.amount) || item.amount <= 0 || !CATEGORIES.includes(item.category) ||
          !isValidDate(item.date) || typeof item.comment !== 'string') return false
      ids.add(item.id)
      sum += item.amount
      return Number.isSafeInteger(sum)
    })
    if (!isCorrect) throw new Error('Некорректные данные')
    return { expenses: saved, isReady: true }
  } catch {
    return { expenses: [], isReady: false }
  }
}

// Записывает траты в браузер и сообщает, получилось ли.
export function storeExpenses(expenses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses))
    return true
  } catch {
    return false
  }
}

// Читает лимиты месяца; при повреждённых данных возвращает null.
export function readBudgetLimits(month) {
  try {
    const raw = localStorage.getItem(BUDGET_STORAGE_PREFIX + month)
    const limits = raw === null ? {} : JSON.parse(raw)
    if (!limits || typeof limits !== 'object' || Array.isArray(limits)) return null
    let total = 0
    for (const [category, limit] of Object.entries(limits)) {
      if (!CATEGORIES.includes(category) || !Number.isSafeInteger(limit) || limit <= 0) return null
      total += limit
      if (!Number.isSafeInteger(total)) return null
    }
    return limits
  } catch {
    return null
  }
}

// Записывает лимит категории и возвращает текст ошибки или пустую строку.
export function storeBudgetLimit(month, category, limit) {
  const previous = readBudgetLimits(month)
  if (previous === null) return 'Не удалось прочитать лимиты. Данные не перезаписаны. Проверьте хранилище браузера.'
  const next = { ...previous, [category]: limit }
  const total = Object.values(next).reduce((sum, value) => sum + value, 0)
  if (!Number.isSafeInteger(total)) return 'Общая сумма лимитов слишком велика для точного расчёта.'
  try {
    localStorage.setItem(BUDGET_STORAGE_PREFIX + month, JSON.stringify(next))
    return ''
  } catch {
    return 'Не удалось сохранить лимит. Проверьте свободное место и доступ к хранилищу браузера.'
  }
}
