import { useId, useRef, useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatMoney, localDate, parseAmount, storeBudgetLimit } from '@/lib/expenses'

// Пишет лимит без знака тенге — для поля ввода.
function formatInput(limit) {
  return limit ? formatMoney(limit).replace(' ₸', '') : ''
}

// Лимит одной категории: поле, расход, остаток и предупреждение.
function BudgetCard({ category, month, limits, spent, isSpentKnown, onSaved, onMonthChanged }) {
  const limit = limits === null ? undefined : limits[category]
  const [value, setValue] = useState(() => formatInput(limit))
  const [error, setError] = useState('')
  const [isInvalid, setIsInvalid] = useState(false)
  const inputRef = useRef(null)
  const id = useId()

  const remaining = limit === undefined || !isSpentKnown ? null : limit - spent
  const isOver = remaining !== null && remaining < 0
  const isReached = remaining === 0
  const tone = isOver ? 'font-bold text-error' : isReached ? 'font-bold text-warning' : ''

  let limitText = 'Лимит не задан'
  if (limits === null) limitText = 'Лимит недоступен'
  else if (limit) limitText = `Лимит: ${formatMoney(limit)}`

  let balanceText = 'Осталось: —'
  if (limits === null || !isSpentKnown) balanceText = 'Осталось: недоступно'
  else if (remaining !== null) balanceText = `Осталось: ${formatMoney(remaining)}`

  // Проверяет и сохраняет введённый лимит.
  function handleSubmit(event) {
    event.preventDefault()
    if (month !== localDate().slice(0, 7)) {
      onMonthChanged()
      return
    }
    const next = parseAmount(value)
    setIsInvalid(next === null)
    if (next === null) {
      setError('Введите положительный целый лимит, например 15 000.')
      inputRef.current.focus()
      return
    }
    const storeError = storeBudgetLimit(month, category, next)
    setError(storeError)
    if (storeError !== '') return
    setValue(formatInput(next))
    onSaved()
  }

  return (
    <Card className="min-w-0 rounded-md bg-muted p-4 text-base ring-border">
      <form className="flex flex-col gap-3" onSubmit={handleSubmit} aria-labelledby={`${id}-title`} noValidate>
        <h3 id={`${id}-title`} className="text-xl font-bold">{category}</h3>
        <Label htmlFor={id} className="font-semibold">Лимит, ₸</Label>
        <Input
          ref={inputRef}
          id={id}
          className="bg-card"
          inputMode="numeric"
          placeholder="15 000"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          aria-invalid={isInvalid}
          aria-describedby={`${id}-saved ${id}-error`}
        />
        <Button type="submit" className="w-full">Сохранить</Button>
        <p id={`${id}-saved`} className="text-muted-foreground wrap-anywhere" aria-live="polite">{limitText}</p>
        <p id={`${id}-error`} className="text-sm text-error empty:hidden" role="status">{error}</p>
        <p className="wrap-anywhere">{isSpentKnown ? `Потрачено: ${formatMoney(spent)}` : 'Потрачено: недоступно'}</p>
        <p className={`wrap-anywhere ${tone}`}>{balanceText}</p>
        <div className="empty:hidden" role="status">
          {(isOver || isReached) && (
            <Badge className={`h-auto px-3 py-1 text-sm ${isOver ? 'bg-error text-on-error' : 'bg-warning text-on-primary'}`}>
              {isOver ? 'Перерасход' : 'Лимит достигнут'}
            </Badge>
          )}
        </div>
      </form>
    </Card>
  )
}

export default BudgetCard
