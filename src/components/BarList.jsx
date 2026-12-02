/** Horizontal bar breakdown. Rows are buttons when `onSelect` is given. */
export default function BarList({ title, items, onSelect, empty = 'No data yet.' }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <section className="panel" aria-label={title}>
      <h3>{title}</h3>
      {items.length === 0 ? <p className="muted">{empty}</p> : (
        <ul className="bars">
          {items.map((i) => {
            const body = (
              <>
                <span className="bar-label">{i.label}</span>
                <span className="bar-track"><span className="bar-fill" style={{ width: `${(i.value / max) * 100}%` }} /></span>
                <span className="bar-value">{i.value}</span>
              </>
            );
            return (
              <li key={i.label}>
                {onSelect
                  ? <button type="button" className="bar-row" onClick={() => onSelect(i.label)} title={`Show ${i.label} games`}>{body}</button>
                  : <div className="bar-row">{body}</div>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
