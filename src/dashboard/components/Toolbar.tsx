import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import DedupeIcon from '../../components/DedupeIcon';
import SettingsIcon from '../../components/SettingsIcon';
import type { Theme } from '../../core/types';
import { nextTheme } from '../../core/theme';
import { useI18n } from '../../components/I18nProvider';

interface Props {
  busy: boolean;
  hint: string;
  theme: Theme;
  onTheme: (t: Theme) => void;
  onDedupe: () => void;
  onSettings: () => void;
  onOrganize: () => void;
  onCleanup: () => void;
}

/** A soft little puppy with a wagging tail and a sleepy blink. */
function DogDoodle(): JSX.Element {
  return (
    <svg className="powerful-dog" width="56" height="34" viewBox="0 0 64 38" aria-hidden focusable="false">
      <g className="powerful-dog__tail" fill="none" strokeLinecap="round">
        <path d="M49 26 C58 27 61 19 57 13" stroke="var(--dog-line)" strokeWidth="6.5" />
        <path d="M49 26 C58 27 61 19 57 13" stroke="var(--dog-ear)" strokeWidth="4.5" />
        <path d="M58.6 17 Q58.3 14.8 57 13" stroke="var(--dog-muzzle)" strokeWidth="4.5" />
      </g>
      <g className="powerful-dog__body">
        <ellipse cx="43" cy="25" rx="13" ry="8.5" fill="var(--dog-fill)" stroke="var(--dog-line)" strokeWidth="1.2" />
        <path d="M34 26 Q44 33 54 26 Q53 33 43 33 Q36 33 34 26Z" fill="var(--dog-ear)" opacity="0.18" />
        <ellipse cx="45" cy="26.5" rx="7" ry="4.5" fill="var(--dog-muzzle)" />
        <ellipse cx="48" cy="32" rx="6" ry="3" fill="var(--dog-fill)" stroke="var(--dog-line)" strokeWidth="1.1" />
        <path d="M47 32 V33 M49 32 V33" stroke="var(--dog-line)" strokeWidth="0.7" strokeLinecap="round" opacity="0.5" />
      </g>
      <g className="powerful-dog__head">
        <g className="powerful-dog__ear powerful-dog__ear--left">
          <path d="M16 8 C8 6 4.5 14 6.5 23 C7.5 28 11 29 14 25 L19 12Z"
            fill="var(--dog-ear)" stroke="var(--dog-line)" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M10 12 Q7 18 10 24" fill="none" stroke="var(--dog-ear-light)" strokeWidth="2" strokeLinecap="round" />
        </g>
        <g className="powerful-dog__ear powerful-dog__ear--right">
          <path d="M35 8 C42 7 46 15 44 23 C43 28 39.5 28.5 36.5 25 L32 12Z"
            fill="var(--dog-ear)" stroke="var(--dog-line)" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M40 12 Q43 18 40 24" fill="none" stroke="var(--dog-ear-light)" strokeWidth="2" strokeLinecap="round" />
        </g>
        <path d="M12 18 C10.5 10 16 4 25.5 4 C35 4 40.5 10 39 18 C39 26 33.5 30 25.5 30 C17.5 30 12 26 12 18Z"
          fill="var(--dog-fill)" stroke="var(--dog-line)" strokeWidth="1.2" />
        <path d="M21 7 Q23 5 25 7 Q25 4.5 28 6.5" fill="none" stroke="var(--dog-ear-light)" strokeWidth="1.3" strokeLinecap="round" />
        <ellipse cx="20" cy="16" rx="5" ry="5.5" fill="var(--dog-ear)" opacity="0.14" />
        <path d="M18.5 12.5 Q20.5 11.5 22 12.5 M29 12.5 Q31 11.5 32.5 12.5"
          fill="none" stroke="var(--dog-line)" strokeWidth="0.8" strokeLinecap="round" opacity="0.45" />
        <g className="powerful-dog__eyes">
          <ellipse cx="20.5" cy="17" rx="2.5" ry="3" fill="var(--dog-line)" />
          <ellipse cx="30.5" cy="17" rx="2.5" ry="3" fill="var(--dog-line)" />
          <circle cx="19.8" cy="16" r="0.9" fill="#fff" />
          <circle cx="29.8" cy="16" r="0.9" fill="#fff" />
          <circle cx="21.3" cy="18.2" r="0.35" fill="#fff" opacity="0.75" />
          <circle cx="31.3" cy="18.2" r="0.35" fill="#fff" opacity="0.75" />
        </g>
        <ellipse cx="16.5" cy="22" rx="2.5" ry="1.4" fill="#eca0a4" opacity="0.7" />
        <ellipse cx="35" cy="22" rx="2.5" ry="1.4" fill="#eca0a4" opacity="0.7" />
        <ellipse cx="25.5" cy="23" rx="7.5" ry="4.8" fill="var(--dog-muzzle)" />
        <path d="M23 20.5 Q25.5 19.5 28 20.5 Q28 23 25.5 23 Q23 22.5 23 20.5Z" fill="var(--dog-line)" />
        <ellipse cx="24.5" cy="20.8" rx="1" ry="0.35" fill="#fff" opacity="0.4" />
        <path d="M25.5 23 V24 M21.5 24 Q23.5 27 25.5 24 Q27.5 27 29.5 24"
          fill="none" stroke="var(--dog-line)" strokeWidth="0.9" strokeLinecap="round" />
        <path d="M25.5 25 Q28.5 24.5 28.5 27 Q28.5 29 27 29 Q25.5 28.5 25.5 25Z"
          fill="#ed9cad" stroke="#ba6b80" strokeWidth="0.6" />
        <path d="M27 26 V27.5" stroke="#ba6b80" strokeWidth="0.5" strokeLinecap="round" />
        <path d="M18 29 Q25.5 32 33 29 L33 31 Q25.5 34 18 31Z" fill="#78b5c3" stroke="var(--dog-line)" strokeWidth="0.8" />
        <circle cx="25.5" cy="32" r="1.6" fill="#f6cc6b" stroke="var(--dog-line)" strokeWidth="0.6" />
      </g>
      <g fill="var(--dog-fill)" stroke="var(--dog-line)" strokeLinecap="round">
        <ellipse cx="16.5" cy="32" rx="4.7" ry="3.1" strokeWidth="1.1" />
        <ellipse cx="33" cy="32" rx="4.7" ry="3.1" strokeWidth="1.1" />
        <path d="M15.5 32 V33.2 M17.5 32 V33.2 M32 32 V33.2 M34 32 V33.2" strokeWidth="0.7" opacity="0.5" />
      </g>
    </svg>
  );
}

export default function Toolbar(props: Props): JSX.Element {
  const t = useI18n();
  const {
    busy,
    hint,
    theme,
    onTheme,
    onDedupe,
    onSettings,
    onOrganize,
    onCleanup,
  } = props;
  const targetTheme = nextTheme(theme);
  const themeTitle = t(targetTheme === 'custom' ? 'switchCustom' : targetTheme === 'dark' ? 'switchDark' : 'switchLight');

  // 3D parallax hover：外层胶囊做 perspective rotateX/Y；内层内容做反向平移产生视差
  const zoneRef = useRef<HTMLDivElement>(null);
  const outerRef = useRef<HTMLButtonElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const zone = zoneRef.current;
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!zone || !outer || !inner) return;

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (reduceMotion) return;

    // 在感应区上挂 perspective，让 rotateX/Y 真正产生 3D 透视
    gsap.set(zone, { perspective: 650 });
    gsap.set(outer, { transformStyle: 'preserve-3d' });

    const outerRX = gsap.quickTo(outer, 'rotationX', { ease: 'power3', duration: 0.5 });
    const outerRY = gsap.quickTo(outer, 'rotationY', { ease: 'power3', duration: 0.5 });
    const innerX = gsap.quickTo(inner, 'x', { ease: 'power3', duration: 0.5 });
    const innerY = gsap.quickTo(inner, 'y', { ease: 'power3', duration: 0.5 });

    const onMove = (e: PointerEvent): void => {
      const rect = zone.getBoundingClientRect();
      // 0~1 归一化坐标
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      // 外层旋转（rotateX 上轻微抬头、rotateY 跟随水平）
      outerRX(gsap.utils.interpolate(12, -12, ny));
      outerRY(gsap.utils.interpolate(-15, 15, nx));
      // 内容反向平移做视差（强度小一些，避免溢出按钮）
      innerX(gsap.utils.interpolate(-4, 4, nx));
      innerY(gsap.utils.interpolate(-3, 3, ny));
    };
    const onLeave = (): void => {
      outerRX(0);
      outerRY(0);
      innerX(0);
      innerY(0);
    };

    zone.addEventListener('pointermove', onMove);
    zone.addEventListener('pointerleave', onLeave);
    return () => {
      zone.removeEventListener('pointermove', onMove);
      zone.removeEventListener('pointerleave', onLeave);
      gsap.killTweensOf([outer, inner]);
    };
  }, []);

  const handleOrganize = (): void => {
    onOrganize();
  };

  return (
    <header className="powerful-toolbar">
      <div className="powerful-toolbar__zone" ref={zoneRef}>
        <button
          ref={outerRef}
          className="powerful-toolbar__primary"
          onClick={handleOrganize}
          disabled={busy}
          title={t('organizeTitle')}
          aria-label={t('organize')}
        >
          <span className="powerful-toolbar__primary-bg" aria-hidden />
          <span className="powerful-toolbar__primary-inner" ref={innerRef}>
            <svg
              className="powerful-toolbar__primary-icon"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden
            >
              <path
                d="M4 7h12 M4 12h8 M4 17h5 M16 13l4 4-4 4 M20 17H10"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span>{t('organize')}</span>
            <svg
              className="powerful-btn__sparkle"
              width="9"
              height="9"
              viewBox="0 0 16 16"
              aria-hidden
            >
              <path
                d="M8 1.5 C8.4 5.2 9.8 6.6 13.5 7 C9.8 7.4 8.4 8.8 8 12.5 C7.6 8.8 6.2 7.4 2.5 7 C6.2 6.6 7.6 5.2 8 1.5 Z"
                fill="currentColor"
              />
            </svg>
          </span>
        </button>
      </div>

      <DogDoodle />

      <div className="powerful-toolbar__group powerful-toolbar__group--right">
        <button
          className="powerful-toolbar__icon-btn"
          onClick={onDedupe}
          disabled={busy}
          title={t('dedupeTitle')}
          aria-label={t('dedupe')}
        >
          <DedupeIcon />
        </button>
        <button className="powerful-toolbar__icon-btn" onClick={onCleanup} disabled={busy} aria-label={t('cleanupTabs')} title={t('cleanupTabs')}>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="10" cy="10" r="7" /><path d="M10 6v4l3 2M16 16l5 5M17 21l4-4" />
          </svg>
        </button>
        <button className="powerful-toolbar__icon-btn" onClick={onSettings} disabled={busy} aria-label={t('settings')} title={t('settings')}><SettingsIcon /></button>
        <button
          className="powerful-toolbar__icon-btn"
          onClick={() => onTheme(targetTheme)}
          title={themeTitle}
          aria-label={themeTitle}
        >
          {targetTheme === 'light' ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
              <circle cx="12" cy="12" r="4" fill="currentColor" />
              <path
                d="M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
              />
            </svg>
          ) : targetTheme === 'dark' ? (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" aria-hidden>
              <path
                d="M20 14.5A8 8 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5Z"
                fill="currentColor"
              />
            </svg>
          ) : (
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 1.8-4.2 1.6 1.6 0 0 1 1.2-2.8H19a2 2 0 0 0 2-2c0-5-4-9-9-9Z" />
              <circle cx="7" cy="10" r="1" fill="currentColor" />
              <circle cx="11" cy="7" r="1" fill="currentColor" />
              <circle cx="16" cy="9" r="1" fill="currentColor" />
            </svg>
          )}
        </button>
      </div>
      {hint && (
        <span className="powerful-toolbar__hint" title={hint} role="status">
          {hint}
        </span>
      )}
    </header>
  );
}
