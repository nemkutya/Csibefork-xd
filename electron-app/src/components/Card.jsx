import React, { memo, useState, useCallback } from 'react';

const Card = memo(function Card({
  card,
  category,
  isSelected,
  isHighlighted,
  style,
  onClick,
  onDoubleClick,
  onContextMenu,
}) {
  const [ripple, setRipple] = useState(null);
  const isActive = Boolean((isSelected || isHighlighted) && card.enabled);
  const isUsed = !card.enabled;

  const handleClick = useCallback((event) => {
    if (!card.enabled) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const size = Math.max(rect.width, rect.height) * 2;

    setRipple({ x: x - size / 2, y: y - size / 2, size });
    setTimeout(() => setRipple(null), 520);

    if (onClick) onClick();
  }, [card.enabled, onClick]);

  const classNames = [
    'card',
    isUsed && 'card--used',
    isActive && 'card--active',
  ].filter(Boolean).join(' ');

  return (
    <div
      className={classNames}
      style={style}
      onClick={handleClick}
      onDoubleClick={onDoubleClick}
      onContextMenu={onContextMenu}
      role="gridcell"
      tabIndex={card.enabled ? 0 : -1}
      aria-disabled={!card.enabled}
      aria-current={isActive ? 'true' : undefined}
      aria-label={`${card.label} pont — ${category.name}${isUsed ? ' — megjátszva' : ''}`}
      data-value={card.label}
    >
      <span className="card-label">{card.label}</span>
      <span className="card-tag" aria-hidden="true">
        {isUsed ? 'MEGJÁTSZVA' : isActive ? 'AKTÍV' : 'PONT'}
      </span>

      {ripple && (
        <span
          className="card-ripple"
          style={{
            left: ripple.x,
            top: ripple.y,
            width: ripple.size,
            height: ripple.size,
          }}
        />
      )}
    </div>
  );
});

export default Card;
