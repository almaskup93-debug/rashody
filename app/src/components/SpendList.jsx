import SectionCard from '@/components/SectionCard'
import SpendCard from '@/components/SpendCard'

// Все траты: последние добавленные сверху.
function SpendList({ expenses, onDelete }) {
  return (
    <SectionCard title="Все траты">
      {expenses.length === 0 ? (
        <p className="text-muted-foreground">Пока нет трат. Добавьте первую.</p>
      ) : (
        <ul className="grid gap-3">
          {expenses.map((item) => (
            <li key={item.id} className="min-w-0">
              <SpendCard
                category={item.category}
                amount={item.amount}
                date={item.date}
                comment={item.comment}
                onDelete={() => onDelete(item.id)}
              />
            </li>
          ))}
        </ul>
      )}
    </SectionCard>
  )
}

export default SpendList
