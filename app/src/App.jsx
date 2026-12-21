import { useEffect, useRef, useState } from 'react'
import AddSpendDialog from '@/components/AddSpendDialog'
import BudgetSection from '@/components/BudgetSection'
import FeedbackSection from '@/components/FeedbackSection'
import SectionCard from '@/components/SectionCard'
import SpendList from '@/components/SpendList'
import TotalSection from '@/components/TotalSection'
import { formatMonth, loadExpenses, localDate, storeExpenses, sumAmounts } from '@/lib/expenses'

const READ_ERROR = 'Не удалось прочитать сохранённые траты. Данные не перезаписаны. Проверьте доступ к хранилищу браузера.'

// Страница учёта расходов.
function App() {
  const [initial] = useState(loadExpenses)
  const [expenses, setExpenses] = useState(initial.expenses)
  const [status, setStatus] = useState(initial.isReady ? '' : READ_ERROR)
  const [now, setNow] = useState(() => new Date())
  const addButtonRef = useRef(null)

  const month = localDate(now).slice(0, 7)
  const monthLabel = formatMonth(now)
  const current = expenses.filter((item) => item.date.slice(0, 7) === month)

  // Пересчитывает месяц и суммы.
  function refresh() {
    setNow(new Date())
  }

  useEffect(() => {
    // Обновляет страницу при возвращении на вкладку.
    function handleReturn() {
      if (!document.hidden) setNow(new Date())
    }
    window.addEventListener('focus', handleReturn)
    document.addEventListener('visibilitychange', handleReturn)
    return () => {
      window.removeEventListener('focus', handleReturn)
      document.removeEventListener('visibilitychange', handleReturn)
    }
  }, [])

  // Сохраняет новый список трат и возвращает текст ошибки или пустую строку.
  function saveExpenses(next) {
    if (!initial.isReady) return 'Сохранение недоступно: сначала проверьте хранилище браузера и обновите страницу.'
    if (!storeExpenses(next)) return 'Не удалось сохранить изменения. Проверьте свободное место и доступ к хранилищу браузера.'
    setExpenses(next)
    refresh()
    return ''
  }

  // Добавляет трату в начало списка.
  function addExpense(expense) {
    if (!Number.isSafeInteger(sumAmounts(expenses) + expense.amount)) {
      return { field: 'amount', error: 'Сумма слишком велика для точного расчёта.' }
    }
    const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2)}`, ...expense }
    const error = saveExpenses([item, ...expenses])
    if (error === '') setStatus('Трата добавлена.')
    return { field: '', error }
  }

  // Удаляет трату и переводит фокус на кнопку добавления.
  function deleteExpense(id) {
    const error = saveExpenses(expenses.filter((item) => item.id !== id))
    setStatus(error || 'Трата удалена.')
    if (error === '') addButtonRef.current.focus()
  }

  // Убирает прежнее сообщение при открытии окна.
  function clearStatus() {
    if (initial.isReady) setStatus('')
  }

  return (
    <main className="mx-auto max-w-[800px] px-4 py-8 max-[520px]:pt-5">
      <header className="mb-6">
        <p className="my-4 text-sm font-bold tracking-eyebrow text-primary uppercase">Личные финансы</p>
        <h1 className="my-2 text-headline font-bold tracking-heading min-[667px]:text-display">Учёт расходов</h1>
        <p className="my-4 text-muted-foreground">Записывайте траты и следите за итогом месяца.</p>
      </header>
      <TotalSection monthLabel={monthLabel} expenses={current} />
      <BudgetSection
        month={month}
        monthLabel={monthLabel}
        expenses={current}
        isSpentKnown={initial.isReady}
        onRefresh={refresh}
      />
      <SectionCard title="Добавить трату">
        <AddSpendDialog triggerRef={addButtonRef} onAdd={addExpense} onOpen={clearStatus} />
        <p className="empty:hidden" role="status">{status}</p>
      </SectionCard>
      <SpendList expenses={expenses} onDelete={deleteExpense} />
      <footer className="py-4 text-sm text-muted-foreground">Данные сохраняются только в этом браузере.</footer>
      <FeedbackSection />
    </main>
  )
}

export default App
