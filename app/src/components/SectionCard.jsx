import { useId } from 'react'
import { Card } from '@/components/ui/card'

// Карточка раздела страницы с заголовком.
function SectionCard({ title, children }) {
  const titleId = useId()

  return (
    <section aria-labelledby={titleId}>
      <Card className="my-4 gap-4 rounded-lg border border-border p-6 text-base shadow-level-1 ring-0">
        <h2 id={titleId} className="text-xl font-bold">{title}</h2>
        {children}
      </Card>
    </section>
  )
}

export default SectionCard
