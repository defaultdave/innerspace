import { useEffect, useRef, useState } from 'react'
import { Choices } from '../components/Choices'
import css from './App.module.css'

type Copied = 'idle' | 'copied' | 'failed'
const COPY_RESULT: Record<Copied, string> = { idle: '', copied: 'Copied.', failed: 'Your browser did not allow copying. The text is still here.' }

/** The end of a full session, with an optional note that lives only in this component's memory. */
export function Finished({ intention, onLeave }: { readonly intention: string; readonly onLeave: () => void }) {
  const [writing, setWriting] = useState(false)
  const [grounded, setGrounded] = useState(0)
  const [note, setNote] = useState('')
  const [copied, setCopied] = useState<Copied>('idle')
  const title = useRef<HTMLHeadingElement>(null)
  useEffect(() => { title.current?.focus() }, [writing])

  const copy = (): void => {
    const lines = [intention && `Intention: ${intention}`, grounded > 0 && `Grounded: ${grounded} of 5`, note]
    navigator.clipboard.writeText(lines.filter(Boolean).join('\n')).then(() => setCopied('copied'), () => setCopied('failed'))
  }

  if (!writing) return (
    <main className={`${css.over} ${css.dim}`}>
      <div className={css.message}>
        <h1 ref={title} tabIndex={-1}>Your session is complete</h1>
        <p>There is nothing you need to do next.</p>
        <div className={css.actions}>
          <button type="button" className={css.primary} onClick={onLeave}>Back to the lobby</button>
          <button type="button" className={css.plain} onClick={() => setWriting(true)}>Write a short note first</button>
        </div>
      </div>
    </main>
  )
  return (
    <main className={`${css.over} ${css.dim} ${css.scroll}`}>
      <div className={css.reflect}>
        <h1 ref={title} tabIndex={-1}>A short note, if you like</h1>
        <Choices legend="How grounded do you feel now?" name="grounded" value={grounded} onChange={setGrounded} options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }))} />
        <label className={css.field}>
          <span>Anything you want to remember?</span>
          <textarea maxLength={600} value={note} onChange={(e) => { setNote(e.target.value); setCopied('idle') }} />
        </label>
        <p className={css.quiet}>This is never saved or sent. It disappears when you leave this screen.</p>
        <div className={css.actions}>
          <button type="button" className={css.primary} onClick={onLeave}>Done</button>
          <button type="button" className={css.plain} onClick={copy} disabled={!note && grounded === 0}>Copy</button>
          <button type="button" className={css.link} onClick={onLeave}>Skip</button>
        </div>
        <p role="status">{COPY_RESULT[copied]}</p>
      </div>
    </main>
  )
}
