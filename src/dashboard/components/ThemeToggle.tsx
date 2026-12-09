import type { Theme } from '../../core/types';
import { nextTheme } from '../../core/theme';
import { useI18n } from '../../components/I18nProvider';

interface Props {
  theme: Theme;
  onChange: (t: Theme) => void;
}

export default function ThemeToggle({ theme, onChange }: Props): JSX.Element {
  const t = useI18n();
  const target = nextTheme(theme);
  return (
    <button
      className="powerful-theme-toggle"
      onClick={() => onChange(target)}
    >
      {target === 'light' ? `☀ ${t('light')}` : target === 'dark' ? `✦ ${t('dark')}` : `◈ ${t('customTheme')}`}
    </button>
  );
}
