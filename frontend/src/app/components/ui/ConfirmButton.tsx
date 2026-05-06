import { useState, useEffect, useRef } from 'react';

interface ConfirmButtonProps {
  onConfirm: () => void;
  children: React.ReactNode;
  className?: string;
  confirmLabel?: string;
}

export function ConfirmButton({
  onConfirm,
  children,
  className,
  confirmLabel = 'Точно?',
}: ConfirmButtonProps) {
  const [pending, setPending] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(timer.current), []);

  const handleFirst = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPending(true);
    timer.current = setTimeout(() => setPending(false), 3000);
  };

  const handleConfirm = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearTimeout(timer.current);
    setPending(false);
    onConfirm();
  };

  const handleCancel = (e: React.MouseEvent) => {
    e.stopPropagation();
    clearTimeout(timer.current);
    setPending(false);
  };

  if (pending) {
    return (
      <span className="inline-flex items-center gap-1">
        <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{confirmLabel}</span>
        <button
          onClick={handleConfirm}
          className="text-xs px-2 py-1 bg-red-600 hover:bg-red-700 text-white rounded transition-colors"
        >
          Да
        </button>
        <button
          onClick={handleCancel}
          className="text-xs px-2 py-1 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 text-slate-700 dark:text-slate-200 rounded transition-colors"
        >
          Нет
        </button>
      </span>
    );
  }

  return (
    <button onClick={handleFirst} className={className}>
      {children}
    </button>
  );
}
