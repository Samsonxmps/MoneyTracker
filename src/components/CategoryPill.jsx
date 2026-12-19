import React from 'react';

/**
 * Pastel pill badge for a spending category.
 */
export default function CategoryPill({ name, color = '#64748B', size = 'sm' }) {
  const padding = size === 'xs' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-medium whitespace-nowrap ${padding}`}
      style={{
        backgroundColor: `${color}16`,
        color: color,
        border: `1px solid ${color}38`,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full shrink-0"
        style={{ backgroundColor: color }}
      />
      {name}
    </span>
  );
}
