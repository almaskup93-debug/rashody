import { useRef, useState } from 'react'
import FormField from '@/components/FormField'
import SectionCard from '@/components/SectionCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  findCaretPosition, formatPhone, getEmailError, getMessageError, getNameError, getPhoneError,
} from '@/lib/feedback'

const FIELDS = [
  { name: 'name', label: 'Имя', getError: getNameError, props: { autoComplete: 'name' } },
  { name: 'email', label: 'Email', getError: getEmailError, props: { inputMode: 'email', autoComplete: 'email', placeholder: 'ivan@example.kz' } },
  { name: 'phone', label: 'Телефон', getError: getPhoneError, props: { type: 'tel', autoComplete: 'tel', placeholder: '+7 (701) 123-45-67' } },
  { name: 'message', label: 'Сообщение', getError: getMessageError, Control: Textarea, props: { rows: 4 } },
]
const EMPTY = { name: '', email: '', phone: '', message: '' }

// Оформляет телефон во время ввода и оставляет курсор у той же цифры.
function applyPhoneMask(input) {
  const phone = formatPhone(input.value)
  if (phone === input.value) return
  const digitsBeforeCaret = input.value.slice(0, input.selectionStart).replace(/\D/g, '').length
  const caret = findCaretPosition(phone, digitsBeforeCaret)
  input.value = phone
  input.setSelectionRange(caret, caret)
}

// Форма обратной связи; данные никуда не отправляются.
function FeedbackSection() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState(EMPTY)
  const [status, setStatus] = useState('')
  const inputs = useRef({})

  // Запоминает ввод, для телефона сначала применяет маску.
  function handleChange(name, input) {
    if (name === 'phone') applyPhoneMask(input)
    const { value } = input
    setValues((previous) => ({ ...previous, [name]: value }))
  }

  // Проверяет все поля и показывает ошибки или подтверждение.
  function handleSubmit(event) {
    event.preventDefault()
    const nextErrors = Object.fromEntries(FIELDS.map((field) => [field.name, field.getError(values[field.name])]))
    setErrors(nextErrors)
    const firstInvalid = FIELDS.find((field) => nextErrors[field.name] !== '')
    if (firstInvalid) {
      setStatus('')
      inputs.current[firstInvalid.name].focus()
    } else {
      setValues(EMPTY)
      setStatus('Спасибо, сообщение получено')
    }
  }

  return (
    <SectionCard title="Обратная связь">
      <form className="grid gap-4" onSubmit={handleSubmit} noValidate>
        {FIELDS.map(({ name, label, Control = Input, props }) => (
          <FormField key={name} label={label} error={errors[name]}>
            {(fieldProps) => (
              <Control
                {...props}
                {...fieldProps}
                ref={(node) => { inputs.current[name] = node }}
                value={values[name]}
                onChange={(event) => handleChange(name, event.target)}
              />
            )}
          </FormField>
        ))}
        <Button type="submit">Отправить</Button>
      </form>
      <p className="text-muted-foreground empty:hidden" role="status">{status}</p>
    </SectionCard>
  )
}

export default FeedbackSection
