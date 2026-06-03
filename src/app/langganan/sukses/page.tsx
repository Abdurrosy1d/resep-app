import { Suspense } from 'react'
import { Loader2 } from 'lucide-react'
import LanggananSuksesContent from './LanggananSuksesContent'

function SuccessFallback() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="h-12 w-12 animate-spin text-brand-500" />
        <p className="text-gray-500">Memverifikasi pembayaran...</p>
      </div>
    </div>
  )
}

export default function LanggananSuksesPage() {
  return (
    <Suspense fallback={<SuccessFallback />}>
      <LanggananSuksesContent />
    </Suspense>
  )
}
