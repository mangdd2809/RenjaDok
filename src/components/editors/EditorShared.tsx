import React from 'react';
import { Plus, Trash2 } from 'lucide-react';

export const SectionHeader: React.FC<{
  kicker?: string;
  title: string;
  description?: string;
  rightSlot?: React.ReactNode;
}> = ({ kicker, title, description, rightSlot }) => (
  <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-4">
    <div>
      {kicker && <p className="text-xs font-medium text-slate-500">{kicker}</p>}
      <h2 className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900">{title}</h2>
      {description && <p className="mt-1 text-sm text-slate-600">{description}</p>}
    </div>
    {rightSlot}
  </div>
);

export const FieldLabel: React.FC<{ children: React.ReactNode; htmlFor?: string }> = ({
  children,
  htmlFor,
}) => (
  <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-medium text-slate-700">
    {children}
  </label>
);

export const TextInput: React.FC<React.InputHTMLAttributes<HTMLInputElement>> = ({
  className = '',
  ...props
}) => (
  <input
    {...props}
    className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D] ${className}`}
  />
);

export const NumberInput: React.FC<{
  value: number;
  onChange: (val: number) => void;
  className?: string;
  placeholder?: string;
}> = ({ value, onChange, className = '', placeholder = '0' }) => (
  <input
    type="number"
    value={Number.isFinite(value) ? value : 0}
    onChange={(e) => onChange(Number(e.target.value) || 0)}
    placeholder={placeholder}
    className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-right font-mono text-sm text-slate-900 tabular-nums focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D] ${className}`}
  />
);

export const TextArea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement>> = ({
  className = '',
  ...props
}) => (
  <textarea
    {...props}
    className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-[#1B365D] focus:outline-none focus:ring-1 focus:ring-[#1B365D] ${className}`}
  />
);

export const CardBlock: React.FC<{
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}> = ({ title, subtitle, action, children, className = '' }) => (
  <section className={`rounded-xl border border-slate-200 bg-white p-5 ${className}`}>
    {(title || action) && (
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          {title && <h3 className="text-sm font-semibold text-slate-900">{title}</h3>}
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    {children}
  </section>
);

export const StringListEditor: React.FC<{
  items: string[];
  onChange: (next: string[]) => void;
  addLabel?: string;
  placeholder?: string;
  multiline?: boolean;
}> = ({ items, onChange, addLabel = 'Tambah Baris', placeholder = 'Tulis poin...', multiline = false }) => {
  const updateAt = (idx: number, val: string) => {
    const copy = [...items];
    copy[idx] = val;
    onChange(copy);
  };
  const removeAt = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };
  return (
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-start gap-2">
          <span className="mt-2 w-5 shrink-0 text-right font-mono text-xs text-slate-400 tabular-nums">
            {idx + 1}.
          </span>
          {multiline ? (
            <TextArea
              rows={2}
              value={item}
              onChange={(e) => updateAt(idx, e.target.value)}
              placeholder={placeholder}
            />
          ) : (
            <TextInput
              value={item}
              onChange={(e) => updateAt(idx, e.target.value)}
              placeholder={placeholder}
            />
          )}
          <button
            type="button"
            onClick={() => removeAt(idx)}
            className="mt-1.5 rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
            title="Hapus"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-slate-400 hover:bg-slate-50"
      >
        <Plus className="h-3.5 w-3.5" />
        {addLabel}
      </button>
    </div>
  );
};
