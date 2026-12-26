import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LOCALES } from '../i18n/index.ts'
import type { LocaleCode } from '../music/notes.ts'
import { useAppState } from '../state/AppState.tsx'
import { Icon } from './Icons.tsx'
import { InstrumentTuningPicker } from './InstrumentTuningPicker.tsx'

const NAV = [
  { to: '/explore', key: 'nav.explore', icon: 'explore' as const },
  { to: '/practice', key: 'nav.practice', icon: 'practice' as const },
  { to: '/progress', key: 'nav.progress', icon: 'progress' as const },
]

export function AppShell() {
  const { t } = useTranslation()
  const { settings, updateSettings } = useAppState()
  const location = useLocation()

  return (
    <div className="shell">
      <header className="topbar">
        <NavLink
          to="/"
          end
          className={({ isActive }) => (isActive ? 'brand active' : 'brand')}
        >
          Pitchy
        </NavLink>
        <nav className="nav" aria-label="Pitchy">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
            >
              <Icon name={item.icon} />
              <span>{t(item.key)}</span>
            </NavLink>
          ))}
        </nav>
        <div className="topbar-tools">
          {location.pathname === '/' ? null : <InstrumentTuningPicker compact />}
          <label className="sr-only" htmlFor="language">
            {t('nav.language')}
          </label>
          <select
            id="language"
            value={settings.language}
            onChange={(event) =>
              updateSettings({ language: event.target.value as LocaleCode })
            }
          >
            {LOCALES.map((locale) => (
              <option key={locale} value={locale}>
                {t(`lang.${locale}`)}
              </option>
            ))}
          </select>
          <label className="volume-control">
            <span className="sr-only">{t('nav.volume')}</span>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              value={Math.round(settings.volume * 100)}
              aria-label={t('nav.volume')}
              onChange={(event) =>
                updateSettings({ volume: Number(event.target.value) / 100 })
              }
            />
          </label>
          <button
            type="button"
            className="icon-btn"
            onClick={() =>
              updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
            }
            aria-label={t('nav.theme')}
          >
            <Icon name={settings.theme === 'light' ? 'moon' : 'sun'} />
          </button>
        </div>
      </header>
      <main className="content">
        <Outlet />
      </main>
      <footer className="footer">{t('footer')}</footer>
    </div>
  )
}
