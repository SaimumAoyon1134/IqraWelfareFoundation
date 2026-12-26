/** The shape `useAsync` returns, passed to a panel so it can show loading, error, empty and data states itself. */
export interface AsyncView<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  retry: () => void;
}
