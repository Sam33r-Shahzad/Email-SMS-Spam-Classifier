import type { ClassifierState } from '../hooks/useClassifier'
import { formatPercent } from '../format'
import { ConfidenceBar } from './ConfidenceBar'
import { IndicativeWords } from './IndicativeWords'

interface ResultCardProps {
  state: ClassifierState
}

function EmptyState() {
  return (
    <div className="flex h-full min-h-64 flex-col items-start justify-center gap-3 border border-dashed border-rule px-6 py-10">
      <div aria-hidden="true" className="flex size-20 items-center justify-center rounded-full border-2 border-dashed border-rule">
        <span className="size-10 rounded-full border-2 border-dashed border-rule" />
      </div>
      <p className="font-semibold">No message checked yet</p>
      <p className="max-w-sm text-sm text-slate">
        Paste a message or load an example, then select Check message. The verdict and the words behind it will
        appear here.
      </p>
    </div>
  )
}

function LoadingState() {
  return (
    <div className="flex h-full min-h-64 flex-col justify-center gap-4 border border-rule bg-sheet px-6 py-10" aria-busy="true">
      <div className="size-24 animate-pulse rounded-full bg-rule/60 motion-reduce:animate-none" />
      <div className="h-3 w-2/3 animate-pulse bg-rule/60 motion-reduce:animate-none" />
      <div className="h-3 w-1/2 animate-pulse bg-rule/60 motion-reduce:animate-none" />
      <span className="sr-only">Checking message</span>
    </div>
  )
}

export function ResultCard({ state }: ResultCardProps) {
  if (state.status === 'loading') {
    return <LoadingState />
  }

  if (state.status !== 'success') {
    return <EmptyState />
  }

  const { result } = state
  const isSpam = result.is_spam
  const stampColor = isSpam ? 'border-spam text-spam' : 'border-ham text-ham'
  const wash = isSpam ? 'bg-spam-wash' : 'bg-ham-wash'

  return (
    <section aria-live="polite" aria-label="Result" className="border border-rule bg-sheet">
      <div className={`flex items-center gap-6 px-6 py-7 ${wash}`}>
        <div
          key={`${result.label}-${result.spam_probability}-${state.text.length}`}
          className={`stamp flex size-28 shrink-0 flex-col items-center justify-center rounded-full border-4 ${stampColor}`}
        >
          <div className={`flex size-[5.6rem] flex-col items-center justify-center rounded-full border ${stampColor}`}>
            <span className="text-2xl font-black tracking-tight">{isSpam ? 'Spam' : 'Clear'}</span>
            <span className="text-[11px] font-semibold">{formatPercent(result.confidence)}</span>
          </div>
        </div>
        <div>
          <h2 className="text-xl font-bold leading-tight">{isSpam ? 'This looks like spam' : 'This looks like a normal message'}</h2>
          <p className="mt-1 text-sm text-slate">
            The model is {formatPercent(result.confidence)} confident in this verdict.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-6 px-6 py-6">
        <ConfidenceBar spamProbability={result.spam_probability} />
        <IndicativeWords words={result.top_words} isSpam={isSpam} processedEmpty={result.processed_text.length === 0} />
      </div>
    </section>
  )
}
