import { formatPercent } from '../format'

interface ConfidenceBarProps {
  spamProbability: number
}

export function ConfidenceBar({ spamProbability }: ConfidenceBarProps) {
  const clamped = Math.min(Math.max(spamProbability, 0), 1)
  const isSpam = clamped >= 0.5

  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold">Spam probability</span>
        <span className={`font-semibold ${isSpam ? 'text-spam' : 'text-ham'}`}>
          {formatPercent(clamped)}
        </span>
      </div>
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(clamped * 100)}
        aria-label="Spam probability"
        className="relative mt-2 h-2.5 bg-rule/60"
      >
        <div
          className={`h-full transition-[width] duration-500 motion-reduce:transition-none ${isSpam ? 'bg-spam' : 'bg-ham'}`}
          style={{ width: `${clamped * 100}%` }}
        />
        <div aria-hidden="true" className="absolute inset-y-[-4px] left-1/2 w-px bg-ink" />
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-slate">
        <span>Normal</span>
        <span>Spam above 50%</span>
      </div>
    </div>
  )
}
