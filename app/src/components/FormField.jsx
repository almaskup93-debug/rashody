import { useId } from 'react'
import { Label } from '@/components/ui/label'

// Подпись, поле и текст ошибки под ним; поле получает id и признаки ошибки.
function FormField({ label, error = '', children }) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id} className="font-semibold">{label}</Label>
      {children({ id, 'aria-invalid': error !== '', 'aria-describedby': errorId })}
      <p id={errorId} className="text-sm text-error empty:hidden" aria-live="polite">{error}</p>
    </div>
  )
}

export default FormField
