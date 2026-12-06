export function HighlightActions({
  busy,
  onDelete,
  onClear,
}: {
  busy: boolean;
  onDelete?: () => void;
  onClear?: () => void;
}) {
  return (
    <div className="glosule-actions">
      <button
        type="button"
        className="glosule-action"
        disabled={busy || !onDelete}
        onClick={onDelete}
      >
        Delete
      </button>
      <button
        type="button"
        className="glosule-action"
        disabled={busy || !onClear}
        onClick={onClear}
      >
        Clear all
      </button>
    </div>
  );
}
