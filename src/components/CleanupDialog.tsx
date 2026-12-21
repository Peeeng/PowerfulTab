import { useEffect, useRef, useState } from 'react';
import type { AutoCleanupSettings, LastAccessedMap, TabInfo } from '../core/types';
import { DEFAULT_RETENTION_INDEX, RETENTION_PERIODS, selectStaleTabIds } from '../core/cleanup';
import { getAutoCleanupSettings, getWhitelist, setAutoCleanupSettings } from '../core/storage';
import { useI18n } from './I18nProvider';
import './settings-dialog.css';

interface Props {
  tabs: TabInfo[];
  lastAccessed: LastAccessedMap;
  windowIds: ReadonlySet<number> | null;
  onConfirm: (ids: number[], cutoff: number) => Promise<number>;
  onClose: () => void;
}

export default function CleanupDialog({ tabs, lastAccessed, windowIds, onConfirm, onClose }: Props): JSX.Element {
  const t = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const pending = useRef(false);
  const [periodIndex, setPeriodIndex] = useState(DEFAULT_RETENTION_INDEX);
  const [referenceTime] = useState(() => Date.now());
  const [whitelist, setWhitelist] = useState<Set<string> | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoSettings, setAutoSettings] = useState<AutoCleanupSettings | null>(null);
  const [autoEnabled, setAutoEnabled] = useState(false);
  const [autoSaving, setAutoSaving] = useState(false);
  const [autoError, setAutoError] = useState<string | null>(null);
  const [autoSaved, setAutoSaved] = useState(false);
  const autoPending = useRef(false);
  const period = RETENTION_PERIODS[periodIndex]!;
  const cutoff = referenceTime - period.hours * 3_600_000;
  const ids = whitelist ? selectStaleTabIds(tabs, lastAccessed, cutoff, windowIds, whitelist) : [];

  useEffect(() => {
    let disposed = false;
    const dialog = dialogRef.current;
    dialog?.showModal();
    void getWhitelist().then((value) => {
      if (!disposed) setWhitelist(new Set(value.urls));
    }).catch((cause: unknown) => {
      if (!disposed) setError(cause instanceof Error ? cause.message : t('retry'));
    });
    void getAutoCleanupSettings().then((value) => {
      if (disposed) return;
      setAutoSettings(value);
      setAutoEnabled(value.enabled);
      if (value.enabled) setPeriodIndex(RETENTION_PERIODS.findIndex((item) => item.hours === value.retentionHours));
    }).catch((cause: unknown) => {
      if (!disposed) setAutoError(cause instanceof Error ? cause.message : t('retry'));
    });
    return () => { disposed = true; dialog?.close(); };
  }, []);

  const confirm = async (): Promise<void> => {
    if (pending.current || autoPending.current || !whitelist || ids.length === 0) return;
    pending.current = true;
    setBusy(true);
    setError(null);
    try {
      await onConfirm(ids, cutoff);
      onClose();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('retry'));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  const saveAuto = async (): Promise<void> => {
    if (!autoSettings || autoPending.current || pending.current) return;
    autoPending.current = true;
    setAutoSaving(true);
    setAutoError(null);
    setAutoSaved(false);
    try {
      const next = await setAutoCleanupSettings(autoEnabled
        ? { enabled: true, retentionHours: period.hours, windowIds: windowIds === null ? null : [...windowIds] }
        : { ...autoSettings, enabled: false });
      setAutoSettings(next);
      setAutoSaved(true);
    } catch (cause) {
      setAutoError(cause instanceof Error ? cause.message : t('retry'));
    } finally {
      autoPending.current = false;
      setAutoSaving(false);
    }
  };

  return (
    <dialog ref={dialogRef} className="powerful-settings powerful-cleanup" aria-labelledby="cleanup-title"
      onCancel={(event) => { if (pending.current || autoPending.current) event.preventDefault(); else onClose(); }}
      onClick={(event) => {
        if (pending.current || autoPending.current || event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right
          || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose();
      }}>
      <form onSubmit={(event) => { event.preventDefault(); void confirm(); }}>
        <h2 id="cleanup-title">{t('cleanupTabs')}</h2>
        <div className="powerful-cleanup__period">
          <label htmlFor="cleanup-period">{t('retainVisits')}</label>
          <output htmlFor="cleanup-period">{period.label}</output>
        </div>
        <input id="cleanup-period" type="range" min="0" max={RETENTION_PERIODS.length - 1} step="1"
          value={periodIndex} disabled={busy || autoSaving || (!autoSettings && !autoError)} aria-valuetext={period.label} aria-describedby="cleanup-description"
          onChange={(event) => { setPeriodIndex(Number(event.target.value)); setAutoSaved(false); }} />
        <div className="powerful-cleanup__ticks" aria-hidden="true">
          {RETENTION_PERIODS.map((item, index) => <span key={item.label} data-selected={index === periodIndex ? '1' : '0'}>{item.label}</span>)}
        </div>
        <p id="cleanup-description">{t('cleanupDescription', { period: period.label })}</p>
        <p>{windowIds ? t('cleanupSelectedWindows', { count: windowIds.size }) : t('cleanupAllWindows')}</p>
        <p>{t('cleanupProtected')}</p>
        <section className="powerful-cleanup__auto" aria-label={t('autoCleanup')}>
          <label htmlFor="auto-cleanup-enabled"><input id="auto-cleanup-enabled" type="checkbox" checked={autoEnabled}
            disabled={busy || autoSaving || !autoSettings} aria-describedby="auto-cleanup-description"
            onChange={(event) => { setAutoEnabled(event.target.checked); setAutoSaved(false); }} />{t('autoCleanup')}</label>
          <p id="auto-cleanup-description">{t('autoCleanupDescription')}</p>
          {!autoSettings && !autoError && <p role="status">{t('loadingAutoCleanup')}</p>}
          {autoSettings?.enabled && <p>{t(autoSettings.windowIds === null ? 'autoCleanupAllWindows' : 'autoCleanupSelectedWindows', {
            period: RETENTION_PERIODS.find((item) => item.hours === autoSettings.retentionHours)!.label,
            count: autoSettings.windowIds?.length ?? 0,
          })}</p>}
          <button type="button" disabled={busy || autoSaving || !autoSettings} onClick={() => void saveAuto()}>
            {t(autoSaving ? 'saving' : 'saveAutoCleanup')}
          </button>
          {autoSaved && <p role="status">{t(autoSettings?.enabled ? 'autoCleanupEnabled' : 'autoCleanupDisabled')}</p>}
          {autoError && <p role="alert">{t('autoCleanupSaveFailed', { error: autoError })}</p>}
        </section>
        {ids.length > (chrome.sessions.MAX_SESSION_RESULTS ?? 25) && <p>{t('cleanupUndoLimit')}</p>}
        {!error && (busy || !whitelist) && <p role="status" aria-live="polite">{t(busy ? 'closingTabs' : 'loadingCleanup')}</p>}
        {error && <p role="alert">{t('cleanupFailed', { error })}</p>}
        <div className="powerful-settings__actions">
          <button type="button" disabled={busy || autoSaving} onClick={onClose}>{t('cancel')}</button>
          <button type="submit" disabled={busy || autoSaving || !whitelist || ids.length === 0}>{t('closeOldTabs', { count: ids.length })}</button>
        </div>
      </form>
    </dialog>
  );
}
