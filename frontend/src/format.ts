export function formatPercent(value: number): string {
  const percent = value * 100
  if (percent >= 99.95) {
    return '>99.9%'
  }
  if (percent < 0.05) {
    return '<0.1%'
  }
  return `${percent.toFixed(1)}%`
}

export function formatTime(iso: string): string {
  return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

export function formatCount(value: number): string {
  return value.toLocaleString()
}
