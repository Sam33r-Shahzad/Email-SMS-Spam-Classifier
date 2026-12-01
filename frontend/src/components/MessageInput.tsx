import type { FormEvent, KeyboardEvent } from 'react'
import { config } from '../config'
import { formatCount } from '../format'

interface MessageInputProps {
  value: string
  onChange: (value: string) => void
  onSubmit: () => void
  onClear: () => void
  loading: boolean
}

const WARNING_RATIO = 0.9

export function MessageInput({ value, onChange, onSubmit, onClear, loading }: MessageInputProps) {
  const length = value.length
  const isEmpty = value.trim().length === 0
  const isOver = length > config.maxInputChars
  const isNear = !isOver && length >= config.maxInputChars * WARNING_RATIO
  const canSubmit = !isEmpty && !isOver && !loading

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (canSubmit) {
      onSubmit()
    }
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && (event.metaKey || event.ctrlKey)) {
      event.preventDefault()
      if (canSubmit) {
        onSubmit()
      }
    }
  }

  const counterTone = isOver ? 'text-spam font-semibold' : isNear ? 'text-caution' : 'text-slate'

  return (
    <form onSubmit={handleSubmit} className="flex flex-col">
      <label htmlFor="message" className="text-sm font-semibold">
        Message
      </label>
      <div
        className={`mt-2 border bg-sheet transition-colors focus-within:border-ink ${isOver ? 'border-spam' : 'border-rule'}`}
      >
        <textarea
          id="message"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          rows={11}
          spellCheck={false}
          placeholder="Paste the body of an email or a text message here."
          aria-describedby="message-counter"
          aria-invalid={isOver}
          className="block w-full resize-y bg-transparent px-4 py-3 text-[15px] leading-relaxed text-ink placeholder:text-slate/70 focus:outline-none disabled:opacity-60"
        />
        <div className="flex items-center justify-between border-t border-rule px-4 py-2 text-xs">
          <span id="message-counter" className={`${counterTone}`} aria-live="polite">
            {formatCount(length)} / {formatCount(config.maxInputChars)} characters
            {isOver ? ', too long to check' : ''}
          </span>
          <span className="hidden text-slate sm:inline">Ctrl or Cmd + Enter to check</span>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex min-w-40 items-center justify-center gap-2 bg-ink px-5 py-2.5 font-semibold text-paper transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {loading ? (
            <>
              <span
                aria-hidden="true"
                className="size-3.5 animate-spin rounded-full border-2 border-paper/40 border-t-paper motion-reduce:animate-none"
              />
              Checking
            </>
          ) : (
            'Check message'
          )}
        </button>
        <button
          type="button"
          onClick={onClear}
          disabled={length === 0 || loading}
          className="px-2 py-2.5 text-sm text-slate underline-offset-4 hover:text-ink hover:underline disabled:cursor-not-allowed disabled:opacity-40 disabled:no-underline"
        >
          Clear
        </button>
      </div>
    </form>
  )
}
