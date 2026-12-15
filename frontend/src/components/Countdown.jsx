import { useNow } from '../hooks.js'

// Temps restant avant deadline : « 9 min 05 s », ou « 9:05 » en version courte
export function Countdown({ deadline, short = false }) {
  const now = useNow()
  const seconds = Math.max(0, Math.round((deadline - now) / 1000))
  const minutes = Math.floor(seconds / 60)
  const rest = String(seconds % 60).padStart(2, '0')
  if (short) return `${minutes}:${rest}`
  return `${minutes} min ${rest} s`
}
