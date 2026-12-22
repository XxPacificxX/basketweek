import type { ComponentChildren } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { plateSvg } from '../lib/plate';
import { undo } from '../lib/store';
import type { Recipe } from '../lib/types';

export const Plate = ({ recipe }: { recipe: Recipe }) => (
  <span class="plate-box" dangerouslySetInnerHTML={{ __html: plateSvg(recipe) }} />
);

export function Dialog({
  label,
  onClose,
  children,
}: {
  label: string;
  onClose: () => void;
  children: ComponentChildren;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && ref.current?.close()}
    >
      <div class="dialog-body">{children}</div>
    </dialog>
  );
}

export interface Message {
  text: string;
  canUndo?: boolean;
}

export function useToast() {
  const [message, setMessage] = useState<Message | null>(null);
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => setMessage(null), 7000);
    return () => clearTimeout(timer);
  }, [message]);
  const toast = (
    <div class="toast-area" role="status">
      {message && (
        <div class="toast">
          <span>{message.text}</span>
          {message.canUndo && (
            <button
              onClick={() => {
                undo();
                setMessage(null);
              }}
            >
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
  return [toast, setMessage] as const;
}

export const Check = ({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (on: boolean) => void;
}) => (
  <label class="check">
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.currentTarget.checked)} />
    {label}
  </label>
);
