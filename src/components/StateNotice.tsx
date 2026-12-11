interface Props {
  loading: boolean;
  error: string;
  onRetry?: () => void;
  loadingText?: string;
}

export default function StateNotice({ loading, error, onRetry, loadingText = "Cargando…" }: Props) {
  if (loading) return <p className="notice" role="status">{loadingText}</p>;
  if (!error) return null;
  return (
    <div className="notice notice-error">
      <p role="alert">{error}</p>
      {onRetry && <button type="button" className="button secondary" onClick={onRetry}>Reintentar</button>}
    </div>
  );
}
