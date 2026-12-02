import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DEFAULT_QUERY } from '../config/constants';
import { useDebounce } from './useDebounce';

/**
 * Single source of truth for search / filters / sorting / pagination = the URL.
 * - `params`    : parsed values read from useSearchParams
 * - `queryKey`  : stable string used as the fetch dependency (no duplicate requests)
 * - `searchInput` / `setSearchInput` : instant text box state, debounced into the URL
 */
export function useGameFilters() {
  const [sp, setSp] = useSearchParams();

  const params = useMemo(() => ({
    q: sp.get('q') || '',
    category: sp.get('category') || '',
    mechanic: sp.get('mechanic') || '',
    players: sp.get('players') || '',
    maxTime: sp.get('maxTime') || '',
    maxComplexity: sp.get('maxComplexity') || '',
    minRating: sp.get('minRating') || '',
    sort: sp.get('sort') || DEFAULT_QUERY.sort,
    order: sp.get('order') === 'asc' ? 'asc' : 'desc',
    page: Math.max(1, Number(sp.get('page')) || DEFAULT_QUERY.page),
    pageSize: Math.max(1, Number(sp.get('pageSize')) || DEFAULT_QUERY.pageSize),
  }), [sp]);

  const queryKey = sp.toString();

  const update = useCallback((patch, { replace = false, keepPage = false } = {}) => {
    setSp((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(patch).forEach(([k, v]) => {
        if (v === '' || v === null || v === undefined) next.delete(k);
        else next.set(k, String(v));
      });
      if (!keepPage && !('page' in patch)) next.delete('page'); // any filter change goes back to page 1
      return next;
    }, { replace });
  }, [setSp]);

  const reset = useCallback(() => setSp({}), [setSp]);

  // Debounced search box -> URL
  const [searchInput, setSearchInput] = useState(params.q);
  const debounced = useDebounce(searchInput, 400);

  useEffect(() => {
    if (debounced !== params.q) update({ q: debounced }, { replace: true });
    // only react to the debounced text, never to URL changes (keeps back/forward working)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  useEffect(() => { setSearchInput(params.q); }, [params.q]); // back/forward/reset -> sync the box

  return { params, queryKey, update, reset, searchInput, setSearchInput };
}
