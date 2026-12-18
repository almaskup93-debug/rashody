import SpendCard from './components/SpendCard.jsx'
import './App.css'

const spends = [
  { id: 'food', category: 'Еда', amount: 5000, date: '2026-12-01', comment: 'Учебный пример: продукты' },
  { id: 'taxi', category: 'Такси', amount: 2500, date: '2026-12-02', comment: '' },
  { id: 'cafe', category: 'Кафе', amount: 12000, date: '2026-12-03', comment: 'Учебный пример: встреча в кафе' },
]

// Показывает учебный список трат на React.
function App() {
  return (
    <main className="mx-auto min-h-screen max-w-2xl px-4 py-8 font-sans text-on-surface sm:px-8">
      <h1 className="mb-8 text-headline font-bold tracking-tight text-primary">
        Учёт расходов на React
      </h1>
      <ul className="space-y-4" aria-label="Траты-примеры">
        {spends.map((spend) => (
          <li key={spend.id}>
            <SpendCard
              category={spend.category}
              amount={spend.amount}
              date={spend.date}
              comment={spend.comment}
            />
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
