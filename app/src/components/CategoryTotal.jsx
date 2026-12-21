import { formatMoney } from '@/lib/expenses'

// Сумма трат одной категории.
function CategoryTotal({ category, amount }) {
  return (
    <div className="min-w-0 rounded-md bg-muted p-4">
      <dt className="text-sm text-muted-foreground">{category}</dt>
      <dd className="mt-2 font-bold wrap-anywhere">{formatMoney(amount)}</dd>
    </div>
  )
}

export default CategoryTotal
