'use client'
import { Printer } from 'lucide-react'

// Brauzerin çap pəncərəsi: orada "PDF kimi saxla" seçmək olur
export default function PrintButton({ className = '' }) {
  return (
    <button type="button" onClick={() => window.print()} className={className}>
      <Printer size={16} aria-hidden="true" /> PDF / Çap
    </button>
  )
}
