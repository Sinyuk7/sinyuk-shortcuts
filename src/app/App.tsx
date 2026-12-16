import { exposureStudy } from '../dev/study'
import { useLanguage } from '../i18n/LanguageProvider'
import { Preferences } from './Preferences'
import { LibraryScaffold, Sidebar } from './Library'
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
import { WorkspaceHeader, ToolbarSlot } from '../components/patterns/workspace'
import { Button } from '../components/ui/controls'
import { ToolModes } from '../components/ui/modes'
import { Link, Route, Routes, useLocation } from 'react-router'
import { ChevronLeft } from 'lucide-react'
import { readAppearance, saveAppearance } from '../platform/storage'
import { categories, toolPath, tools, type Tool } from './registry'
import { Update, type OfflineState } from './Update'
import '../styles/exposure-conversion.css'
import { Help } from './Help'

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
function ToolHeader({
  tool,
  toolbar,
}: {
  tool: Tool
  toolbar: (node: HTMLDivElement | null) => void
}) {
  const { locale } = useLanguage()
  const title = tool.name[locale]
  return tool.layout === 'visual' ? (
    <WorkspaceHeader title={title} toolbar={toolbar} />
  ) : (
    <PageHeader title={title}>
      {tool.help && <Help key={locale} load={tool.help[locale]} title={title} />}
    </PageHeader>
  )
}
function ToolScaffold({ tool }: { tool: Tool }) {
  const { t } = useLanguage()
  const [toolbar, setToolbar] = useState<HTMLDivElement | null>(null)
  const loading = (
    <p data-loading role="status">
      {t.loading}
    </p>
  )
  return (
    <div data-tool={tool.id} data-layout={tool.layout}>
      <ToolHeader tool={tool} toolbar={setToolbar} />
      <div className={tool.demo ? 'tool-body center' : 'tool-body'}>
        {tool.demo && <tool.icon size={48} className="text-accent" />}
        <Boundary>
          <Suspense fallback={loading}>
            <ToolbarSlot value={toolbar}>
              <ToolModes value={tool.modes}>
                <tool.Page />
              </ToolModes>
            </ToolbarSlot>
          </Suspense>
        </Boundary>
      </div>
    </div>
  )
}
export default function AppScaffold() {
  const { t, locale } = useLanguage()
  const { pathname, state } = useLocation()
  const settings = pathname === '/settings'
  const activePath = settings ? state?.from : pathname
  const activeTool = tools.find((tool) => toolPath(tool) === activePath)
  const galleryOpen = Gallery && activePath === '/dev/design-system'
  const returnPath = settings && (activeTool || galleryOpen) ? activePath : '/'
  const home = pathname === '/'
  const [appearance, setAppearance] = useState(readAppearance)
  const [offline, setOffline] = useState<OfflineState>('unconfirmed')
  const [saved, setSaved] = useState(true)
  const [query, setQuery] = useState('')
  const category: Category | '' =
    typeof state?.category === 'string' && Object.hasOwn(categories, state.category)
      ? state.category
      : ''
  const [list, setList] = useState(false)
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
  return (
    <>
      <Sidebar
        category={category}
        home={home}
        settings={settings}
        activePath={activePath}
        clear={() => setQuery('')}
      />
      <main
        data-exposure={
          activeTool?.id === 'exposure' && !settings
            ? (import.meta.env.DEV && exposureStudy()) || 'B'
            : undefined
        }
        tabIndex={-1}
        className={
          settings
            ? 'settings-main'
            : activeTool?.layout === 'visual'
              ? 'workspace-main'
              : activeTool
                ? 'tool-main'
                : undefined
        }
      >
        {!home && (settings || activeTool?.layout !== 'visual') && (
          <Link className="back" state={{ category }} to={returnPath} replace={returnPath !== '/'}>
            <ChevronLeft />
            {returnPath === '/' ? title : (activeTool?.name[locale] ?? t.designSystem)}
          </Link>
        )}
        {/* Keep only the current workspace mounted while settings covers it. */}
        <div hidden={settings && returnPath !== '/'}>
          <Routes location={{ pathname: returnPath !== '/' ? returnPath : pathname, state }}>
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
                <LibraryScaffold
                  category={category}
                  title={title}
                  query={query}
                  setQuery={setQuery}
                  list={list}
                  setList={setList}
                />
              }
            />
            <Route path="/settings" element={null} />
            {tools.map((t) => (
              <Route key={t.id} path={toolPath(t)} element={<ToolScaffold key={t.id} tool={t} />} />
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
      {import.meta.env.PROD && <Update onOffline={setOffline} />}
    </>
  )
}
