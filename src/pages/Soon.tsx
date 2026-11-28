import { EmptyState } from '@/components/ui'
import { Hourglass } from 'lucide-react'
export default function Soon({ title }: { title: string }) {
  return <div className="grid gap-6"><h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1><EmptyState icon={<Hourglass className="size-8" aria-hidden="true" />} title="Pendiente de implementar" text="Esta sección se construye en la siguiente fase." /></div>
}
