/* Replaces: src/components/common/PageHeader.jsx

   The Dashboard uses the full-bleed masthead instead of this component.
   Every other page (Farmers, Milk collection, Ledger, ...) uses PageHeader,
   so the masthead stays reserved for the one screen that opens the app. */

export default function PageHeader({ title, description, actions }) {
  return (
    <div className="masthead-inner" style={{ padding: '0 0 20px' }}>
      <div className="masthead-main">
        <h1 className="masthead-title" style={{ fontSize: 30 }}>
          {title}
        </h1>
        {description && <p className="masthead-lede">{description}</p>}
      </div>

      {actions && <div className="masthead-actions">{actions}</div>}
    </div>
  );
}