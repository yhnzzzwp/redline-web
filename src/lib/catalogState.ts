export function catalogState(loading: boolean, error: boolean, count: number, filtered: boolean) {
  if (loading) return 'loading';
  if (error) return 'error';
  if (count > 0) return 'ready';
  return filtered ? 'no-match' : 'empty';
}
