/* Replaces: src/components/common/EmptyState.jsx */

/**
 * @param icon         Lucide component.
 * @param title        Short headline, e.g. "No farmers yet".
 * @param description  One line of guidance.
 * @param action       Optional node, typically a <button className="btn btn-sm btn-primary">.
 * @param tone         'default' | 'error' — error tint for failed-load states.
 */
export default function EmptyState({ icon: Icon, title, description, action, tone = 'default' }) {
  return (
    <div className={`empty-state${tone === 'error' ? ' is-error' : ''}`}>
      {Icon && (
        <span className="empty-state-icon" aria-hidden="true">
          <Icon />
        </span>
      )}
      <div className="empty-state-title">{title}</div>
      {description && <p className="empty-state-desc">{description}</p>}
      {action && <div className="empty-state-action">{action}</div>}
    </div>
  );
}
