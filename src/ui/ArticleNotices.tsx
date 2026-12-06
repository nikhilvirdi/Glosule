import type { Highlight } from "../lib/storage";

export function ArticleNotices({
  orphaned,
  onDelete,
  onUndo,
  failure,
  onRetry,
  onDismiss,
  busy,
}: {
  orphaned: Highlight[];
  onDelete: (id: string) => void;
  onUndo?: () => void;
  failure?: string;
  onRetry: () => void;
  onDismiss: () => void;
  busy: boolean;
}) {
  if (!orphaned.length && !onUndo && !failure) return null;

  return (
    <div className="glosule-notices" aria-label="Glosule notices">
      {onUndo && (
        <div className="glosule-notice">
          <span role="status">Highlights deleted.</span>
          <button type="button" onClick={onUndo} disabled={busy}>
            Undo
          </button>
        </div>
      )}
      {failure && (
        <div className="glosule-notice">
          <span role="alert">{failure}</span>
          <button type="button" onClick={onRetry} disabled={busy}>
            Retry
          </button>
          <button type="button" onClick={onDismiss}>
            Dismiss
          </button>
        </div>
      )}
      {orphaned.length > 0 && (
        <details className="glosule-orphans">
          <summary>
            {orphaned.length} orphaned{" "}
            {orphaned.length === 1 ? "highlight" : "highlights"}
          </summary>
          <p>Saved text without a unique match in this article.</p>
          <ul>
            {orphaned.map(({ id, selector }) => (
              <li key={id}>
                <q>{selector.exact}</q>
                <button
                  type="button"
                  onClick={() => onDelete(id)}
                  disabled={busy}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
