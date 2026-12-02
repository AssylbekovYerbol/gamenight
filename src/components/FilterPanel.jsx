import { CATEGORIES, MECHANICS, PAGE_SIZES, SORT_OPTIONS } from '../config/constants';
import FormField from './FormField';

const range = (n) => Array.from({ length: n }, (_, i) => i + 1);

export default function FilterPanel({ params, searchInput, onSearchChange, onChange, onReset }) {
  const set = (key) => (e) => onChange({ [key]: e.target.value });
  return (
    <form className="filters" role="search" onSubmit={(e) => e.preventDefault()}>
      <FormField label="Search" type="search" value={searchInput} placeholder="Title, designer, mechanic…" onChange={(e) => onSearchChange(e.target.value)} />
      <FormField as="select" label="Category" value={params.category} onChange={set('category')}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </FormField>
      <FormField as="select" label="Mechanic" value={params.mechanic} onChange={set('mechanic')}>
        <option value="">Any mechanic</option>
        {MECHANICS.map((m) => <option key={m}>{m}</option>)}
      </FormField>
      <FormField as="select" label="Players" value={params.players} onChange={set('players')}>
        <option value="">Any number</option>
        {range(8).map((n) => <option key={n} value={n}>{n} {n === 1 ? 'player' : 'players'}</option>)}
      </FormField>
      <FormField as="select" label="Max play time" value={params.maxTime} onChange={set('maxTime')}>
        <option value="">Any length</option>
        {[30, 60, 90, 120, 180].map((t) => <option key={t} value={t}>Up to {t} min</option>)}
      </FormField>
      <FormField as="select" label="Max complexity" value={params.maxComplexity} onChange={set('maxComplexity')}>
        <option value="">Any complexity</option>
        {range(5).map((n) => <option key={n} value={n}>{n} of 5</option>)}
      </FormField>
      <FormField as="select" label="Min rating" value={params.minRating} onChange={set('minRating')}>
        <option value="">Any rating</option>
        {[6, 7, 8, 9].map((r) => <option key={r} value={r}>{r}+ stars</option>)}
      </FormField>
      <div className="row row-end">
        <FormField as="select" label="Sort by" value={params.sort} onChange={set('sort')}>
          {SORT_OPTIONS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </FormField>
        <button type="button" className="btn btn-ghost" onClick={() => onChange({ order: params.order === 'asc' ? 'desc' : 'asc' })} aria-label={`Sort order: ${params.order === 'asc' ? 'ascending' : 'descending'}. Click to reverse.`}>
          {params.order === 'asc' ? '↑ Asc' : '↓ Desc'}
        </button>
      </div>
      <FormField as="select" label="Per page" value={params.pageSize} onChange={set('pageSize')}>
        {PAGE_SIZES.map((n) => <option key={n} value={n}>{n}</option>)}
      </FormField>
      <button type="button" className="btn btn-ghost" onClick={onReset}>Reset all</button>
    </form>
  );
}
