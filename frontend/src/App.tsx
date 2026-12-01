import { useCallback, useRef, useState } from 'react'
import { HistoryList } from './components/HistoryList'
import { MessageInput } from './components/MessageInput'
import { ResultCard } from './components/ResultCard'
import { SampleButtons } from './components/SampleButtons'
import { StatusBanner } from './components/StatusBanner'
import { config } from './config'
import { hamSamples, spamSamples } from './data/samples'
import { useClassifier } from './hooks/useClassifier'
import { useHealth, type HealthStatus } from './hooks/useHealth'
import { useHistory } from './hooks/useHistory'
import { describeError } from './messages'
import type { HistoryEntry } from './types'

const healthCopy: Record<Exclude<HealthStatus, 'ok' | 'checking'>, { title: string; detail: string }> = {
  unreachable: {
    title: 'The classification server is not running',
    detail: `Start it with python run.py in the backend folder. Expected at ${config.apiBaseUrl}.`,
  },
  model_unavailable: {
    title: 'The model files could not be loaded',
    detail: 'The server is running but the model is unavailable. Check the backend logs.',
  },
}

function ServerIndicator({ status }: { status: HealthStatus }) {
  const label = {
    checking: 'Connecting',
    ok: 'Model ready',
    model_unavailable: 'Model unavailable',
    unreachable: 'Server offline',
  }[status]
  const dot = status === 'ok' ? 'bg-ham' : status === 'checking' ? 'bg-rule' : 'bg-spam'
  return (
    <span className="inline-flex items-center gap-2 text-sm text-slate" role="status">
      <span aria-hidden="true" className={`size-2 rounded-full ${dot}`} />
      {label}
    </span>
  )
}

function App() {
  const [text, setText] = useState('')
  const sampleIndex = useRef({ spam: 0, ham: 0 })
  const health = useHealth()
  const history = useHistory()
  const { state, classify, reset } = useClassifier(history.add)
  const loading = state.status === 'loading'

  const submit = useCallback(() => {
    void classify(text)
  }, [classify, text])

  const loadSample = (kind: 'spam' | 'ham') => {
    const pool = kind === 'spam' ? spamSamples : hamSamples
    const index = sampleIndex.current[kind] % pool.length
    sampleIndex.current[kind] = index + 1
    setText(pool[index])
    reset()
  }

  const clear = () => {
    setText('')
    reset()
  }

  const selectHistory = (entry: HistoryEntry) => {
    setText(entry.text)
    reset()
    document.getElementById('message')?.focus()
  }

  const healthProblem = health.status === 'unreachable' || health.status === 'model_unavailable' ? health.status : null
  const requestError = state.status === 'error' ? describeError(state.error) : null

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-rule">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <span className="text-lg font-black tracking-tight">Spam Check</span>
          <ServerIndicator status={health.status} />
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-10 pb-16 sm:px-6">
        <div className="max-w-2xl">
          <h1 className="text-4xl leading-[1.05] font-black tracking-tight text-balance sm:text-5xl">
            Is this message spam?
          </h1>
          <p className="mt-3 text-lg text-slate">
            Paste an email or text message and the classifier will sort it as spam or a normal message, and show the
            words that tipped the decision.
          </p>
        </div>

        {healthProblem ? (
          <div className="mt-8">
            <StatusBanner
              tone="warning"
              title={healthCopy[healthProblem].title}
              action={
                <button
                  type="button"
                  onClick={health.recheck}
                  className="border border-ink px-3 py-1.5 text-sm font-semibold hover:bg-ink hover:text-paper"
                >
                  Try again
                </button>
              }
            >
              {healthCopy[healthProblem].detail}
            </StatusBanner>
          </div>
        ) : null}

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-12">
          <div className="flex flex-col gap-5">
            <SampleButtons onSpam={() => loadSample('spam')} onHam={() => loadSample('ham')} disabled={loading} />
            <MessageInput value={text} onChange={setText} onSubmit={submit} onClear={clear} loading={loading} />
          </div>
          <div className="flex flex-col gap-4">
            {requestError ? (
              <StatusBanner tone="error" title={requestError.title}>
                {requestError.detail}
              </StatusBanner>
            ) : null}
            <ResultCard state={state} />
          </div>
        </div>

        <div className="mt-16">
          <HistoryList entries={history.entries} onSelect={selectHistory} onClear={history.clear} disabled={loading} />
        </div>
      </main>

      <footer className="border-t border-rule">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-6 text-sm text-slate sm:px-6">
          <p>
            The model was trained on short SMS-style messages, so long or formal emails may be misclassified. Use the
            result as a guide, not a final decision.
          </p>
          <p>Naive Bayes classifier with TF-IDF features. Messages are checked by your local server and are not saved by it.</p>
        </div>
      </footer>
    </div>
  )
}

export default App
