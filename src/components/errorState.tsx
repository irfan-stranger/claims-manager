interface ErrorStateProps {
  message: string;
  onRetry: () => void;
  isRetrying?: boolean;
}

export function ErrorState({ message, onRetry, isRetrying = false }: ErrorStateProps) {
  return (
    <div
      role="alert"
      className="rounded border border-red-300 bg-red-50 p-4 text-red-900"
    >
      <p className="font-medium">Something went wrong</p>
      <p className="mt-1 text-sm">{message}</p>
      <button
        type="button"
        onClick={() => {
          if (!isRetrying) onRetry();
        }}
        disabled={isRetrying}
        aria-label={isRetrying ? "Retrying claim load" : "Retry loading claims"}
        aria-disabled={isRetrying}
        className="mt-3 rounded border border-red-700 px-3 py-1 font-medium
                   aria-disabled:opacity-60
                   focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {isRetrying ? "Retrying…" : "Retry"}
      </button>
    </div>
  );
}