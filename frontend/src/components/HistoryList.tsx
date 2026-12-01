import { formatPercent, formatTime } from '../format'
import type { HistoryEntry } from '../types'

interface HistoryListProps {
  entries: HistoryEntry[]
  onSelect: (entry: HistoryEntry) => void
  onClear: () => void
  disabled?: boolean
}

export function HistoryList({ entries, onSelect, onClear, disabled }: HistoryListProps) {
  return (
    <section aria-labelledby="history-heading">
      <div className="flex items-baseline justify-between border-b border-ink pb-2">
        <h2 id="history-heading" className="text-lg font-bold">
          Checked this session
          {entries.length > 0 ? <span className="ml-2 text-sm font-normal text-slate">{entries.length}</span> : null}
        </h2>
        {entries.length > 0 ? (
          <button
            type="button"
            onClick={onClear}
            className="text-sm text-slate underline-offset-4 hover:text-ink hover:underline"
          >
            Clear history
          </button>
        ) : null}
      </div>
      {entries.length === 0 ? (
        <p className="py-6 text-sm text-slate">
          Messages you check appear here so you can compare results or load one again. History is cleared when you
          close this tab.
        </p>
      ) : (
        <ul className="divide-y divide-rule">
          {entries.map((entry) => {
            const isSpam = entry.label === 'spam'
            return (
              <li key={entry.id}>
                <button
                  type="button"
                  onClick={() => onSelect(entry)}
                  disabled={disabled}
                  className="group grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 py-3 text-left transition-colors hover:bg-sheet disabled:cursor-not-allowed disabled:opacity-60 sm:px-2"
                  aria-label={`Load message checked at ${formatTime(entry.createdAt)}, ${isSpam ? 'spam' : 'normal'}`}
                >
                  <span
                    className={`w-14 border px-1.5 py-0.5 text-center text-xs font-bold ${isSpam ? 'border-spam text-spam' : 'border-ham text-ham'}`}
                  >
                    {isSpam ? 'Spam' : 'Clear'}
                  </span>
                  <span className="min-w-0 truncate text-sm group-hover:text-ink">{entry.text}</span>
                  <span className="flex flex-col items-end text-xs text-slate">
                    <span>{formatPercent(entry.confidence)}</span>
                    <span>{formatTime(entry.createdAt)}</span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
