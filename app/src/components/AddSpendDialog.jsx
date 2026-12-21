import { useRef, useState } from 'react'
import FormField from '@/components/FormField'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { CATEGORIES, isValidDate, localDate, parseAmount } from '@/lib/expenses'

const NO_ERRORS = { amount: '', date: '', save: '' }

// Возвращает пустые поля формы с сегодняшней датой.
function emptyFields() {
  return { amount: '', category: CATEGORIES[0], date: localDate(), comment: '' }
}

// Кнопка «Добавить трату» и окно с формой.
function AddSpendDialog({ triggerRef, onAdd, onOpen }) {
  const [isOpen, setIsOpen] = useState(false)
  const [fields, setFields] = useState(emptyFields)
  const [errors, setErrors] = useState(NO_ERRORS)
  const amountRef = useRef(null)
  const dateRef = useRef(null)

  // Открывает окно с чистыми полями или закрывает его.
  function handleOpenChange(nextOpen) {
    if (nextOpen) {
      setFields(emptyFields())
      setErrors(NO_ERRORS)
      onOpen()
    }
    setIsOpen(nextOpen)
  }

  // Меняет одно поле формы.
  function setField(name, value) {
    setFields((previous) => ({ ...previous, [name]: value }))
  }

  // Проверяет поля и отдаёт новую трату на сохранение.
  function handleSubmit(event) {
    event.preventDefault()
    const amount = parseAmount(fields.amount)
    const amountError = amount === null ? 'Введите положительную целую сумму, например 5 000.' : ''
    const dateError = isValidDate(fields.date) ? '' : 'Укажите корректную дату.'
    setErrors({ amount: amountError, date: dateError, save: '' })
    if (amountError !== '') {
      amountRef.current.focus()
    } else if (dateError !== '') {
      dateRef.current.focus()
    } else {
      const result = onAdd({ amount, category: fields.category, date: fields.date, comment: fields.comment.trim() })
      if (result.field === 'amount') {
        setErrors({ ...NO_ERRORS, amount: result.error })
        amountRef.current.focus()
      } else if (result.error !== '') {
        setErrors({ ...NO_ERRORS, save: result.error })
      } else {
        setIsOpen(false)
      }
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button ref={triggerRef} size="xl" className="w-full sm:w-fit">Добавить трату</Button>
      </DialogTrigger>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto p-6 text-base sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="pr-10 text-xl font-bold">Новая трата</DialogTitle>
          <DialogDescription>Комментарий можно не заполнять.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
          <FormField label="Сумма, ₸" error={errors.amount}>
            {(props) => (
              <Input {...props} ref={amountRef} inputMode="numeric" placeholder="5 000" value={fields.amount}
                onChange={(event) => setField('amount', event.target.value)} />
            )}
          </FormField>
          <FormField label="Категория">
            {(props) => (
              <Select value={fields.category} onValueChange={(value) => setField('category', value)}>
                <SelectTrigger {...props} className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent position="popper">
                  {CATEGORIES.map((category) => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FormField>
          <FormField label="Дата" error={errors.date}>
            {(props) => (
              <Input {...props} ref={dateRef} type="date" value={fields.date}
                onChange={(event) => setField('date', event.target.value)} />
            )}
          </FormField>
          <FormField label="Комментарий (необязательно)">
            {(props) => (
              <Input {...props} maxLength={300} placeholder="Например, продукты" value={fields.comment}
                onChange={(event) => setField('comment', event.target.value)} />
            )}
          </FormField>
          <p className="text-sm text-error empty:hidden" role="status">{errors.save}</p>
          <Button type="submit">Добавить</Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default AddSpendDialog
