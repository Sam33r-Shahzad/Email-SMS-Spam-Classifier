interface SampleButtonsProps {
  onSpam: () => void
  onHam: () => void
  disabled?: boolean
}

const buttonClass =
  'rounded-full border border-rule bg-sheet px-3.5 py-1.5 text-sm text-ink transition-colors hover:border-ink disabled:cursor-not-allowed disabled:opacity-50'

export function SampleButtons({ onSpam, onHam, disabled }: SampleButtonsProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="basis-full text-sm text-slate sm:basis-auto">Try an example:</span>
      <button type="button" className={buttonClass} onClick={onSpam} disabled={disabled}>
        <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-full bg-spam" />
        Spam message
      </button>
      <button type="button" className={buttonClass} onClick={onHam} disabled={disabled}>
        <span aria-hidden="true" className="mr-2 inline-block size-2 rounded-full bg-ham" />
        Normal message
      </button>
    </div>
  )
}
