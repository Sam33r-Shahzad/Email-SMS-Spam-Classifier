import type { ReactNode } from 'react'

interface StatusBannerProps {
  tone: 'error' | 'warning'
  title: string
  children?: ReactNode
  action?: ReactNode
}

const toneStyles = {
  error: 'border-spam bg-spam-wash text-ink',
  warning: 'border-caution bg-[#fbf1df] text-ink',
} as const

const markStyles = {
  error: 'bg-spam',
  warning: 'bg-caution',
} as const

export function StatusBanner({ tone, title, children, action }: StatusBannerProps) {
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={`flex flex-col gap-3 border-l-4 px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${toneStyles[tone]}`}
    >
      <div className="flex gap-3">
        <span aria-hidden="true" className={`mt-1.5 size-2 shrink-0 rounded-full ${markStyles[tone]}`} />
        <div>
          <p className="font-semibold">{title}</p>
          {children ? <p className="mt-0.5 text-sm text-slate">{children}</p> : null}
        </div>
      </div>
      {action ? <div className="shrink-0 pl-5 sm:pl-0">{action}</div> : null}
    </div>
  )
}
