import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { formatDate, formatMoney } from '@/lib/expenses'

// Показывает одну трату с кнопкой удаления.
function SpendCard({ category, amount, date, comment = '', onDelete }) {
  return (
    <Card className="flex-row items-center justify-between gap-4 rounded-md p-4 text-base ring-border">
      <div className="min-w-0 wrap-anywhere">
        <strong className="text-xl font-bold">{formatMoney(amount)}</strong>
        <p className="mt-2 text-muted-foreground">
          {category} · {formatDate(date)}
        </p>
        {comment !== '' && <p className="mt-2">{comment}</p>}
      </div>
      <Button
        variant="destructive"
        className="shrink-0 px-4"
        onClick={onDelete}
        aria-label={`Удалить трату ${formatMoney(amount)}, ${category}, ${formatDate(date)}`}
      >
        Удалить
      </Button>
    </Card>
  )
}

export default SpendCard
