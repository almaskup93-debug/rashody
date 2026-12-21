import { useState } from 'react'
import BudgetCard from '@/components/BudgetCard'
import SectionCard from '@/components/SectionCard'
import { CATEGORIES, readBudgetLimits, sumAmounts } from '@/lib/expenses'

// Бюджет текущего месяца по всем категориям.
function BudgetSection({ month, monthLabel, expenses, isSpentKnown, onRefresh }) {
  const [message, setMessage] = useState('')
  const limits = readBudgetLimits(month)
  const readError = limits === null
    ? 'Не удалось прочитать лимиты. Сохранённые данные не изменены. Проверьте хранилище браузера и обновите страницу.'
    : ''

  // Убирает старое сообщение и перечитывает лимиты.
  function handleSaved() {
    setMessage('')
    onRefresh()
  }

  // Предупреждает о смене месяца и обновляет страницу.
  function handleMonthChanged() {
    setMessage('Начался новый месяц. Введите лимит заново.')
    onRefresh()
  }

  return (
    <SectionCard title="Бюджет на месяц">
      <p className="text-muted-foreground">{monthLabel}</p>
      <p className="text-error empty:hidden" role="status">{readError || message}</p>
      <div className="grid gap-4 min-[521px]:grid-cols-2">
        {CATEGORIES.map((category) => (
          <BudgetCard
            key={`${month}-${category}`}
            category={category}
            month={month}
            limits={limits}
            spent={sumAmounts(expenses.filter((item) => item.category === category))}
            isSpentKnown={isSpentKnown}
            onSaved={handleSaved}
            onMonthChanged={handleMonthChanged}
          />
        ))}
      </div>
    </SectionCard>
  )
}

export default BudgetSection
