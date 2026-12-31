import css from '../app/App.module.css'

interface ChoicesProps<T extends string | number> {
  readonly legend: string
  readonly name: string
  readonly value: T
  readonly options: readonly { readonly value: T; readonly label: string }[]
  readonly onChange: (value: T) => void
}

/** A row of radio buttons, so arrow keys and screen readers work without extra code. */
export function Choices<T extends string | number>({ legend, name, value, options, onChange }: ChoicesProps<T>) {
  return (
    <fieldset className={css.group}>
      <legend>{legend}</legend>
      <div className={css.choices}>
        {options.map((o) => (
          <label key={o.value} className={css.choice}>
            <input type="radio" name={name} checked={o.value === value} onChange={() => onChange(o.value)} />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
