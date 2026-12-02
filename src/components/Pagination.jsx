export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) return null;
  const pages = [];
  for (let p = Math.max(1, page - 2); p <= Math.min(totalPages, page + 2); p++) pages.push(p);
  return (
    <nav className="pagination" aria-label="Pagination">
      <button type="button" className="btn btn-ghost" disabled={page === 1} onClick={() => onChange(page - 1)}>Previous</button>
      {pages[0] > 1 && <button type="button" className="btn btn-ghost" onClick={() => onChange(1)}>1</button>}
      {pages[0] > 2 && <span aria-hidden="true">…</span>}
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          className={`btn ${p === page ? '' : 'btn-ghost'}`}
          aria-current={p === page ? 'page' : undefined}
          onClick={() => onChange(p)}
        >{p}</button>
      ))}
      {pages.at(-1) < totalPages - 1 && <span aria-hidden="true">…</span>}
      {pages.at(-1) < totalPages && <button type="button" className="btn btn-ghost" onClick={() => onChange(totalPages)}>{totalPages}</button>}
      <button type="button" className="btn btn-ghost" disabled={page === totalPages} onClick={() => onChange(page + 1)}>Next</button>
    </nav>
  );
}
