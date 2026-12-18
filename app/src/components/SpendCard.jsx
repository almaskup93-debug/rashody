// Показывает одну трату и скрывает пустой комментарий.
function SpendCard({ category, amount, date, comment = '' }) {
  const formattedAmount = amount.toLocaleString('ru-RU', {
    maximumFractionDigits: 0,
  }).replace(/[\u00a0\u202f]/g, ' ')
  const formattedDate = date.split('-').reverse().join('.')

  return (
    <article className="rounded-lg border-l-4 border-primary bg-surface-container-lowest p-4 shadow-level-1 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
        <h2 className="min-w-0 break-words text-title font-semibold">{category}</h2>
        <p className="whitespace-nowrap text-title font-bold tabular-nums text-primary">
          {formattedAmount} ₸
        </p>
      </div>
      <time className="mt-2 block text-label text-on-surface-variant" dateTime={date}>
        {formattedDate}
      </time>
      {comment.trim() !== '' && (
        <p className="mt-4 break-words text-body text-on-surface-variant">{comment}</p>
      )}
    </article>
  )
}

export default SpendCard
