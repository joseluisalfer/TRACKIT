import { Repeat2 } from 'lucide-react'

export default function Logo({ size = 'size-8', icon = 'size-4' }: { size?: string; icon?: string }) {
  return <span aria-hidden="true" className={`grid ${size} place-items-center rounded-lg bg-accent text-accent-ink`}><Repeat2 className={icon} /></span>
}
