import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

/* Replaces: src/components/common/StatCard.jsx */

const DELTA_ICON = { up: TrendingUp, down: TrendingDown, flat: Minus };

/**
 * @param label     Metric name.
 * @param value     Pre-formatted value — format at the data layer, not here.
 * @param unit      Small suffix after the value, e.g. "L" or "%".
 * @param icon      Lucide component.
 * @param tone      'credit' (default) | 'debit' — tints the icon chip.
 * @param delta     { direction: 'up'|'down'|'flat', value: string, tone?: 'positive'|'negative' }
 * @param hint      Secondary line beside the delta.
 * @param loading   Renders the skeleton state.
 * @param onClick   Makes the card an actionable button.
 */
export default function StatCard({
  label,
  value,
  unit,
  icon: Icon,
  tone = 'credit',
  delta,
  hint,
  loading = false,
  onClick,
}) {
  if (loading) {
    return (
      <div className="metric" aria-busy="true">
        <div className="metric-top">
          <span className="skeleton" style={{ width: 92, height: 12, marginTop: 8 }} />
          <span className="skeleton" style={{ width: 34, height: 34, borderRadius: 11 }} />
        </div>
        <span className="skeleton" style={{ width: 132, height: 30, display: 'block', marginTop: 10 }} />
        <span className="skeleton" style={{ width: 80, height: 12, display: 'block', marginTop: 13 }} />
      </div>
    );
  }

  // Direction describes movement; tone decides whether that movement reads well.
  // A falling advance balance is a "down" arrow with a positive tone.
  const deltaClass =
    delta?.tone === 'positive'
      ? 'is-up'
      : delta?.tone === 'negative'
        ? 'is-down'
        : delta?.direction === 'down'
          ? 'is-down'
          : '';

  const DeltaIcon = DELTA_ICON[delta?.direction || 'flat'];
  const Element = onClick ? 'button' : 'div';

  return (
    <Element
      className={`metric${tone === 'debit' ? ' is-debit' : ''}`}
      {...(onClick ? { type: 'button', onClick } : {})}
    >
      <div className="metric-top">
        <span className="metric-label">{label}</span>
        {Icon && (
          <span className="metric-icon" aria-hidden="true">
            <Icon />
          </span>
        )}
      </div>

      <div className="metric-value">
        {value}
        {unit && <span className="metric-unit">{unit}</span>}
      </div>

      {(delta || hint) && (
        <div className="metric-foot">
          {delta && (
            <span className={`metric-delta ${deltaClass}`}>
              <DeltaIcon aria-hidden="true" />
              {delta.value}
            </span>
          )}
          {hint && <span className="metric-hint">{hint}</span>}
        </div>
      )}
    </Element>
  );
}