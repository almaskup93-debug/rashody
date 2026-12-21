import CategoryTotal from '@/components/CategoryTotal'
import SectionCard from '@/components/SectionCard'
import { CATEGORIES, formatMoney, sumAmounts } from '@/lib/expenses'

// Итог текущего месяца и суммы по категориям.
function TotalSection({ monthLabel, expenses }) {
  return (
    <SectionCard title="За текущий месяц">
      <p className="text-muted-foreground">{monthLabel}</p>
      <p className="text-headline font-bold wrap-anywhere sm:text-display" aria-live="polite">
        {formatMoney(sumAmounts(expenses))}
      </p>
      <dl className="grid grid-cols-2 gap-4" aria-label="Итоги по категориям">
        {CATEGORIES.map((category) => (
          <CategoryTotal
            key={category}
            category={category}
            amount={sumAmounts(expenses.filter((item) => item.category === category))}
          />
        ))}
      </dl>
    </SectionCard>
  )
}

export default TotalSection
