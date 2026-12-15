import { useLanguage } from '../i18n/LanguageProvider'
import { locales, languageNames } from '../i18n/locale'
import type { Category } from './registry'
import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useLayoutEffect,
  useState,
  type ReactNode,
} from 'react'
import { PageHeader } from '../components/patterns/pages'
import { WorkspaceHeader } from '../components/patterns/workspace'
import { KeyValueRow, Segments, Button } from '../components/ui/controls'
import { Link, Route, Routes, useLocation } from 'react-router'
import { ChevronLeft, LayoutGrid, List, Search, Settings, SearchX, Check } from 'lucide-react'
import { Input } from '../components/ui/input'
import { appearances, readAppearance, saveAppearance, type Appearance } from '../platform/storage'
import { capabilities } from '../platform/capabilities'
import { categories, filterTools, toolPath, tools, type Tool } from './registry'
import { Update, type OfflineState } from './Update'
import { Help } from './Help'

const categoryIds = Object.keys(categories) as Category[]
const Gallery = import.meta.env.DEV ? lazy(() => import('../dev/Gallery')) : null

function Failure() {
  const { t } = useLanguage()
  return (
    <div role="alert">
      {t.loadError} <Button onClick={() => location.reload()}>{t.retry}</Button>
    </div>
  )
}
class Boundary extends Component<{ children: ReactNode; fallback?: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (this.props.fallback ?? <Failure />) : this.props.children
  }
}
function ToolPage({ tool }: { tool: Tool }) {
  const { locale, t } = useLanguage()
  const title = tool.name[locale]
  const loading = (
    <p data-loading role="status">
      {t.loading}
    </p>
  )
  return (
    <>
      {!tool.workspace && (
        <PageHeader title={title}>
          {tool.help && <Help key={locale} load={tool.help[locale]} title={title} />}
        </PageHeader>
      )}
      <div data-tool={tool.id} className={tool.demo ? 'center' : undefined}>
        {tool.demo && <tool.icon size={48} className="text-accent" />}
        <Boundary
          fallback={
            tool.workspace ? (
              <>
                <WorkspaceHeader title={title} />
                <Failure />
              </>
            ) : undefined
          }
        >
          <Suspense
            fallback={
              tool.workspace ? (
                <>
                  <WorkspaceHeader title={title} />
                  {loading}
                </>
              ) : (
                loading
              )
            }
          >
            <tool.Page />
          </Suspense>
        </Boundary>
      </div>
    </>
  )
}
function Preferences({
  offline,
  value,
  change,
  saved,
}: {
  offline: OfflineState
  value: Appearance
  change: (v: Appearance) => void
  saved: boolean
}) {
  const { t, locale, preference, saved: languageSaved, change: setLanguage } = useLanguage()
  const support = capabilities()
  const [online,setOnline] = useState(navigator.onLine)
  useEffect(()=>{
    const sync = () => setOnline(navigator.onLine)
    window.addEventListener('online',sync)
    window.addEventListener('offline',sync)
    return ()=>{
      window.removeEventListener('online',sync)
      window.removeEventListener('offline',sync)
    }
  },[])
  return (
    <>
      <PageHeader title={t.settings} />
      <div className="preferences">
        <fieldset>
          <legend>{t.appearance}</legend>
          {appearances.map((option) => (
            <label key={option}>
              {t[option]}
              <input
                className="sr-only"
                type="radio"
                name="appearance"
                checked={option === value}
                onChange={() => change(option)}
              />
              {option === value && <Check className="text-accent" />}
            </label>
          ))}
        </fieldset>
        {!saved && <p role="status">{t.appearanceError}</p>}
        <fieldset>
          <legend>{t.language}</legend>
          {(['system', ...locales] as const).map((option) => (
            <label key={option}>
              {option === 'system' ? t.System : <span lang={option}>{languageNames[option]}</span>}
              <input
                type="radio"
                className="sr-only"
                name="language"
                checked={option === preference}
                onChange={() => setLanguage(option)}
              />
              {option === 'system' && preference === 'system' && (
                <span className="resolved-language" lang={locale}>
                  {languageNames[locale]}
                </span>
              )}
              {option === preference && <Check className="text-accent" aria-hidden="true" />}
            </label>
          ))}
        </fieldset>
        {!languageSaved && <p role="status">{t.languageError}</p>}
        <h2>{t.support}</h2>
        <dl className="grouped">
          {(Object.keys(support) as (keyof typeof support)[]).map((key) => (
            <KeyValueRow key={key} label={t[key]} value={t[support[key]]} />
          ))}
        </dl>
        <p>{t.supportNote}</p>
        <h2>{t.offlineAccess}</h2>
        <dl className="grouped" aria-live="polite">
          <KeyValueRow label={t.coreFiles} value={t[support.offline === 'available' ? offline : support.offline]} />
          <KeyValueRow label={t.connection} value={online ? t.connected : t.disconnected} />
        </dl>
        <p>{t.cacheNote}</p>
      </div>
    </>
  )
}
export default function App() {
  const { t, locale } = useLanguage()
  const { pathname, state } = useLocation()
  const settings = pathname === '/settings'
  const activePath = settings ? state?.from : pathname
  const activeTool = tools.find((tool) => toolPath(tool) === activePath)
  const galleryOpen = Gallery && activePath === '/dev/design-system'
  const returnPath = settings && (activeTool || galleryOpen) ? activePath : '/'
  const home = pathname === '/'
  const [appearance, setAppearance] = useState(readAppearance)
  const [offline,setOffline] = useState<OfflineState>('unconfirmed')
  const [saved, setSaved] = useState(true)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | ''>('')
  const [list, setList] = useState(false)
  const matches = filterTools(query, category)
  const title = category ? t[category] : t.home
  useLayoutEffect(() => {
    const system = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = appearance === 'System' ? system.matches : appearance === 'Dark'
      document.documentElement.classList.toggle('dark', dark)
      document
        .querySelector('meta[name=theme-color]')
        ?.setAttribute('content', dark ? '#101012' : '#ffffff')
    }
    apply()
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [appearance])
  useEffect(() => {
    const heading = settings
      ? t.settings
      : home
        ? title
        : (activeTool?.name[locale] ?? (galleryOpen ? t.designSystem : t.missing))
    document.title = t.title(heading)
  }, [settings, home, title, activeTool, locale, galleryOpen, t])
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector('main')?.focus({ preventScroll: true })
  }, [pathname])
  const navigation: (Category | '')[] = ['', ...categoryIds]
  return (
    <>
      <aside className="sidebar">
        <Link
          to="/"
          className="brand"
          onClick={() => {
            setCategory('')
            setQuery('')
          }}
        >
          <img alt="" src="/icons/180.png" />
          Sinyuk Shortcuts
        </Link>
        <nav aria-label={t.library}>
          <Link
            to="/"
            aria-current={home && !category ? 'page' : undefined}
            onClick={() => {
              setCategory('')
              setQuery('')
            }}
          >
            <LayoutGrid size={20} />
            {t.home}
            <small>{tools.length}</small>
          </Link>
          <h2>{t.categories}</h2>
          {categoryIds.map((name) => {
            const Icon = categories[name]
            return (
              <Link
                key={name}
                to="/"
                aria-current={home && name === category ? 'page' : undefined}
                onClick={() => {
                  setCategory(name)
                  setQuery('')
                }}
              >
                <Icon size={20} />
                {t[name]}
                <small>{filterTools('', name).length}</small>
              </Link>
            )
          })}
        </nav>
        <Link
          to="/settings"
          state={{ from: activePath }}
          replace={settings}
          aria-current={settings ? 'page' : undefined}
        >
          <Settings size={21} />
          {t.settings}
        </Link>
      </aside>
      <main
        tabIndex={-1}
        className={!settings && activeTool?.workspace ? 'workspace-main' : undefined}
      >
        {!home && (settings || !activeTool?.workspace) && (
          <Link className="back" to={returnPath} replace={returnPath !== '/'}>
            <ChevronLeft />
            {returnPath === '/' ? title : (activeTool?.name[locale] ?? t.designSystem)}
          </Link>
        )}
        {/* Keep only the current workspace mounted while settings covers it. */}
        <div hidden={settings && returnPath !== '/'}>
          <Routes location={returnPath !== '/' ? returnPath : pathname}>
            {Gallery && (
              <Route
                path="/dev/design-system"
                element={
                  <>
                    <PageHeader title={t.designSystem} />
                    <Suspense fallback={<p role="status">{t.loading}</p>}>
                      <Gallery />
                    </Suspense>
                  </>
                }
              />
            )}
            <Route
              path="/"
              element={
                <>
                  <PageHeader title={title}>
                    <Link className="mobile" to="/settings" aria-label={t.settings}>
                      <Settings />
                    </Link>
                    <label className="search">
                      <Search size={19} />
                      <Input
                        type="search"
                        aria-label={t.search}
                        placeholder={t.search}
                        className="pl-10"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                      />
                    </label>
                    <Segments label={t.view}>
                      {[LayoutGrid, List].map((Icon, i) => {
                        const label = i ? t.list : t.grid
                        return (
                          <button
                            key={i}
                            title={label}
                            aria-label={label}
                            aria-pressed={list === !!i}
                            onClick={() => setList(!!i)}
                          >
                            <Icon size={18} />
                          </button>
                        )
                      })}
                    </Segments>
                  </PageHeader>
                  <nav className="mobile filters" aria-label={t.categories}>
                    {navigation.map((name) => (
                      <button
                        key={name}
                        aria-pressed={category === name}
                        onClick={() => setCategory(name)}
                      >
                        {name ? t[name] : t.all}
                      </button>
                    ))}
                  </nav>
                  {matches.length ? (
                    <div className={list ? 'rows' : 'tiles'}>
                      {matches.map((tool) => (
                        <Link
                          key={tool.id}
                          to={toolPath(tool)}
                          className={`tool ${tool.accent ?? 'blue'}`}
                        >
                          <tool.icon className="symbol" aria-hidden="true" />
                          <strong>{tool.name[locale]}</strong>
                          {list && <span>{tool.description[locale]}</span>}
                          {tool.demo && <small>{t.demo}</small>}
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="center" role="status">
                      <SearchX size={44} />
                      <h2>{t.empty}</h2>
                      <button
                        onClick={() => {
                          setQuery('')
                          setCategory('')
                        }}
                      >
                        {t.clear}
                      </button>
                    </div>
                  )}
                </>
              }
            />
            <Route path="/settings" element={null} />
            {tools.map((t) => (
              <Route key={t.id} path={toolPath(t)} element={<ToolPage key={t.id} tool={t} />} />
            ))}
            <Route path="*" element={<h1>{t.missing}</h1>} />
          </Routes>
        </div>
        {settings && (
          <Preferences
            offline={offline}
            value={appearance}
            saved={saved}
            change={(v) => {
              setAppearance(v)
              setSaved(saveAppearance(v))
            }}
          />
        )}
      </main>
      {import.meta.env.PROD && <Update onOffline={setOffline}/>}
    </>
  )
}
