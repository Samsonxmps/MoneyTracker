import React, { useState } from 'react';
import { X } from 'lucide-react';
import { useMoney } from '../store/MoneyContext';
import { THEME } from '../utils/theme';

const PRESET_COLORS = [
  '#D97706', // amber
  '#DC2626', // red
  '#2563EB', // blue
  '#6355B5', // primary purple
  '#059669', // emerald
  '#DB2777', // pink
  '#0D9488', // teal
  '#EA580C', // orange
  '#4F46E5', // indigo
];

export default function AddCategoryModal({ open, onClose, onCreated }) {
  const { state, dispatch } = useMoney();
  const [name, setName] = useState('');
  const [color, setColor] = useState(THEME.accent);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Category name is required.');
      return;
    }
    const exists = state.categories.some(
      (c) => c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      setError('A category with this name already exists.');
      return;
    }

    dispatch({ type: 'ADD_CATEGORY', payload: { name: trimmed, color } });
    setName('');
    setError('');
    if (onCreated) onCreated(trimmed);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#253141]/35 p-4">
      <div
        className="w-full max-w-sm rounded-[14px] overflow-hidden"
        style={{
          backgroundColor: THEME.surface,
          border: `1px solid ${THEME.border}`,
          boxShadow: '0 8px 24px rgba(37, 49, 65, 0.12)',
        }}
      >
        <div className="mm-card-header flex items-center justify-between px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#253141]">Add Custom Category</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[#64748B] transition duration-150 hover:bg-[#E2E8F0]/60 hover:text-[#253141]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#253141]">Category Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError('');
              }}
              placeholder="e.g. Healthcare, Shopping"
              className="mm-input mt-1 w-full px-3 py-2 text-sm"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#253141]">Color</label>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              {PRESET_COLORS.map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setColor(preset)}
                  className={`h-7 w-7 rounded-full border-2 transition duration-150 ${
                    color === preset ? 'scale-110 border-[#253141]' : 'border-transparent'
                  }`}
                  style={{ backgroundColor: preset }}
                  aria-label={`Select color ${preset}`}
                />
              ))}
              <label className="ml-1 flex items-center gap-1.5 text-xs text-[#64748B] cursor-pointer">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="h-7 w-7 cursor-pointer rounded border-0 bg-transparent p-0"
                />
                <span>Custom</span>
              </label>
            </div>
          </div>

          {error && <p className="text-xs font-medium text-[#BE123C]">{error}</p>}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-[10px] border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-medium text-[#253141] transition duration-150 hover:bg-[#F4F6F8]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="mm-btn-primary px-4 py-2 text-sm font-medium"
            >
              Create Category
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
