import type { IndicativeWord } from '../types'

interface IndicativeWordsProps {
  words: IndicativeWord[]
  isSpam: boolean
  processedEmpty: boolean
}

export function IndicativeWords({ words, isSpam, processedEmpty }: IndicativeWordsProps) {
  if (processedEmpty) {
    return (
      <p className="text-sm text-slate">
        After removing common words and punctuation, nothing meaningful was left to analyse. The result is based on
        the model's overall spam rate, so treat it with caution.
      </p>
    )
  }

  if (words.length === 0) {
    return <p className="text-sm text-slate">No words in this message lean toward spam.</p>
  }

  const strongest = words[0].score

  return (
    <div>
      <p className="text-sm font-semibold">{isSpam ? 'Words that flagged it' : 'Words that lean toward spam'}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {words.map((word) => {
          const strength = strongest > 0 ? word.score / strongest : 0
          return (
            <li
              key={word.token}
              className="flex items-center gap-2 border border-spam/30 bg-spam-wash px-2.5 py-1 text-sm"
              title={`Weight ${word.score.toFixed(3)}`}
            >
              <span className="font-medium">{word.token}</span>
              <span aria-hidden="true" className="h-1 w-8 bg-spam/20">
                <span className="block h-full bg-spam" style={{ width: `${Math.max(strength, 0.1) * 100}%` }} />
              </span>
            </li>
          )
        })}
      </ul>
      <p className="mt-2 text-xs text-slate">Words are shown in their stemmed form, the way the model reads them.</p>
    </div>
  )
}
