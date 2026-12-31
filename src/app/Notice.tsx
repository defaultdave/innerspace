import { useEffect, useRef } from 'react'
import css from './App.module.css'

/** Shown before every session. The browser's own dialog handles focus and Escape. */
export function Notice({ travels, drifts, onAccept, onClose }: { readonly travels: boolean; readonly drifts: boolean; readonly onAccept: () => void; readonly onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current; d?.showModal(); return () => d?.close() }, [])
  return (
    <dialog ref={ref} className={css.notice} aria-labelledby="notice-title" onCancel={(e) => { e.preventDefault(); onClose() }}>
      <h2 id="notice-title">Before you begin</h2>
      <p>Sit somewhere comfortable. Stop if you feel dizzy, sick, disoriented, anxious or uncomfortable.</p>
      {travels && <p>This world carries you slowly forward. If that feels wrong, choose Gentle or Still and it will stop.</p>}
      {drifts && <p>The tunnel moves slowly past you and its walls turn. If that feels wrong, choose Still, look away, or take the headset off. You can end at any time.</p>}
      <p>Talk to a clinician first if you have a relevant medical condition or a history of seizures. Do not use this while intoxicated, or while feeling the effects of sedating or dissociative medication.</p>
      <div className={css.actions}>
        <button type="button" className={css.primary} onClick={onAccept}>I am seated, begin</button>
        <button type="button" className={css.plain} onClick={onClose}>Go back</button>
      </div>
    </dialog>
  )
}
