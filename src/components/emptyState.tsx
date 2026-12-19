interface EmptyStateProps {
  title?: string;
  description?: string;
  onClear?: () => void;
}

export function EmptyState({
  title = "No claims match your filters",
  description = "Try a different search or remove a filter.",
  onClear,
}: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white py-16 text-center">
      <p className="text-lg font-medium text-slate-900">{title}</p>
      <p className="mt-1 text-sm text-slate-600">{description}</p>
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear all claim filters"
          className="mt-4 rounded bg-slate-900 px-4 py-2 text-white
                     focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}