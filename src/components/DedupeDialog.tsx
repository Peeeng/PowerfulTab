import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import type { DedupeScope } from '../core/types';
import { getDedupeTabIds } from '../core/tabs';
import { useI18n } from './I18nProvider';
import './settings-dialog.css';

interface Props {
  onConfirm: (scope: DedupeScope, previewIds: number[]) => Promise<void>;
  onClose: () => void;
}

export default function DedupeDialog({ onConfirm, onClose }: Props): JSX.Element {
  const t = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pending = useRef(false);
  const [scope, setScope] = useState<DedupeScope>('perWindow');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ scope: DedupeScope; ids: number[] } | null>(null);
  const ids = preview?.scope === scope ? preview.ids : null;

  const onOptionKeyDown = (event: KeyboardEvent<HTMLButtonElement>): void => {
    if (pending.current) return;
    let target: DedupeScope;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      target = scope === 'perWindow' ? 'allWindows' : 'perWindow';
    } else if (event.key === 'Home') target = 'perWindow';
    else if (event.key === 'End') target = 'allWindows';
    else return;
    event.preventDefault();
    setScope(target);
    event.currentTarget.parentElement?.querySelector<HTMLButtonElement>(`[value="${target}"]`)?.focus();
  };

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => { dialog?.close(); };
  }, []);

  useEffect(() => {
    let disposed = false;
    setPreview(null);
    setError(null);
    void getDedupeTabIds(scope).then((ids) => {
      if (!disposed) setPreview({ scope, ids });
    }).catch((cause: unknown) => {
      if (!disposed) setError(cause instanceof Error ? cause.message : t('unknownError'));
    });
    return () => { disposed = true; };
  }, [scope, t]);

  const confirm = async (): Promise<void> => {
    if (pending.current || !ids || ids.length === 0) return;
    pending.current = true;
    setBusy(true);
    setError(null);
    try {
      await onConfirm(scope, ids);
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('unknownError'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  return (
    <dialog ref={dialogRef} className="powerful-settings powerful-dedupe" aria-labelledby="dedupe-title"
      onCancel={(event) => { if (pending.current) event.preventDefault(); else onClose(); }}
      onClick={(event) => {
        if (pending.current || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}>
      <form onSubmit={(event) => { event.preventDefault(); void confirm(); }}>
        <h2 id="dedupe-title">{t('dedupe')}</h2>
        <p>{t('dedupeDescription')}</p>
        <div className="powerful-dedupe__options" role="group" aria-label={t('dedupeScope')}>
          {(['perWindow', 'allWindows'] as const).map((option) => <button key={option}
            className="powerful-dedupe__option" type="button" value={option}
            aria-pressed={scope === option} aria-describedby={`dedupe-${option}-description`}
            tabIndex={scope === option ? 0 : -1} disabled={busy} autoFocus={option === 'perWindow'}
            onClick={() => { if (!pending.current) setScope(option); }} onKeyDown={onOptionKeyDown}>
            <span>{t(option === 'perWindow' ? 'dedupePerWindow' : 'dedupeAllWindows')}</span>
            <small id={`dedupe-${option}-description`}>
              {t(option === 'perWindow' ? 'dedupePerWindowDescription' : 'dedupeAllWindowsDescription')}
            </small>
          </button>)}
        </div>
        {!error && (busy || !ids) && <p role="status" aria-live="polite">{t(busy ? 'deduping' : 'loadingDedupe')}</p>}
        {error && <p role="alert">{t('failed', { error })}</p>}
        <div className="powerful-settings__actions">
          <button type="button" disabled={busy} onClick={onClose}>{t('cancel')}</button>
          <button type="submit" disabled={busy || !ids || ids.length === 0}>
            {t(busy ? 'deduping' : 'dedupeCount', { count: ids?.length ?? 0 })}
          </button>
        </div>
      </form>
    </dialog>
  );
}
