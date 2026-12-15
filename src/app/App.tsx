import { Component, Suspense, useEffect, useLayoutEffect, useState, type ReactNode } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router'
import { ChevronLeft, LayoutGrid, List, Search, Settings, SearchX, Check } from 'lucide-react'
import { Input } from '../components/ui/input'
import { appearances, readAppearance, saveAppearance, type Appearance } from '../platform/storage'
import { capabilities } from '../platform/capabilities'
import { categories, filterTools, toolPath, tools, type Tool } from './registry'
import { Update } from './Update'

class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <div role="alert">
        Unable to load this tool. <button onClick={() => location.reload()}>Retry</button>
      </div>
    ) : (
      this.props.children
    )
  }
}
function Workspace({ tool }: { tool: Tool }) {
  return (
    <>
      <h1>{tool.name}</h1>
      <div className="center">
        <tool.icon size={60} className="text-accent" />
        {tool.demo && <h2>Demo</h2>}
        <Boundary>
          <Suspense fallback={<p role="status">Loading…</p>}>
            <tool.Page />
          </Suspense>
        </Boundary>
      </div>
    </>
  )
}
function Preferences({
  value,
  change,
  saved,
}: {
  value: Appearance
  change: (v: Appearance) => void
  saved: boolean
}) {
  return (
    <>
      <h1>Settings</h1>
      <div className="preferences">
        <fieldset>
          <legend>Appearance</legend>
          {appearances.map((option) => (
            <label key={option}>
              {option}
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
        {!saved && (
          <p role="status">Storage unavailable. Appearance applies to this session only.</p>
        )}
        <h2>Browser support</h2>
        <dl>
          {Object.entries(capabilities()).map(([key, status]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{status}</dd>
            </div>
          ))}
        </dl>
        <p>API support only. Permissions and devices have not been tested.</p>
      </div>
    </>
  )
}
export default function App() {
  const { pathname } = useLocation()
  const home = pathname === '/'
  const [appearance, setAppearance] = useState(readAppearance)
  const [saved, setSaved] = useState(true)
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [list, setList] = useState(false)
  const matches = filterTools(query, category)
  const title = category || 'All Shortcuts'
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
    const heading = document.querySelector('h1')
    document.title = `${heading?.textContent || 'Sinyuk Shortcuts'} | Sinyuk Shortcuts`
  }, [pathname, category])
  useEffect(() => {
    window.scrollTo(0, 0)
    document.querySelector('main')?.focus({ preventScroll: true })
  }, [pathname])
  const navigation = [['', LayoutGrid] as const, ...Object.entries(categories)]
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
        <nav aria-label="Library">
          <Link
            to="/"
            aria-current={home && !category ? 'page' : undefined}
            onClick={() => {
              setCategory('')
              setQuery('')
            }}
          >
            <LayoutGrid size={20} />
            All Shortcuts<small>{tools.length}</small>
          </Link>
          <h2>Categories</h2>
          {Object.entries(categories).map(([name, Icon]) => (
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
              {name}
              <small>{filterTools('', name).length}</small>
            </Link>
          ))}
        </nav>
        <Link to="/settings" aria-current={pathname === '/settings' ? 'page' : undefined}>
          <Settings size={21} />
          Settings
        </Link>
      </aside>
      <main tabIndex={-1}>
        {!home && (
          <Link className="back" to="/">
            <ChevronLeft />
            {title}
          </Link>
        )}
        <Routes>
          <Route
            path="/"
            element={
              <>
                <header>
                  <h1>{title}</h1>
                  <Link className="mobile" to="/settings" aria-label="Settings">
                    <Settings />
                  </Link>
                  <label className="search">
                    <Search size={19} />
                    <Input
                      type="search"
                      aria-label="Search shortcuts"
                      placeholder="Search shortcuts"
                      className="pl-10"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  <div className="modes">
                    {[LayoutGrid, List].map((Icon, i) => {
                      const label = i ? 'List view' : 'Grid view'
                      return (
                        <button
                          key={label}
                          title={label}
                          aria-label={label}
                          aria-pressed={list === !!i}
                          onClick={() => setList(!!i)}
                        >
                          <Icon size={18} />
                        </button>
                      )
                    })}
                  </div>
                </header>
                <nav className="mobile filters" aria-label="Categories">
                  {navigation.map(([name]) => (
                    <button
                      key={name}
                      aria-pressed={category === name}
                      onClick={() => setCategory(name)}
                    >
                      {name || 'All'}
                    </button>
                  ))}
                </nav>
                {matches.length ? (
                  <div className={list ? 'rows' : 'tiles'}>
                    {matches.map((t) => (
                      <Link key={t.id} to={toolPath(t)} className={`tool ${t.accent ?? 'blue'}`}>
                        <t.icon className="symbol" aria-hidden="true" />
                        {!list && <t.icon aria-hidden="true" className="art" strokeWidth={0.85} />}
                        <strong>{t.name}</strong>
                        {list && <span>{t.description}</span>}
                        {t.demo && <small>Demo</small>}
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="center" role="status">
                    <SearchX size={44} />
                    <h2>No shortcuts found</h2>
                    <button
                      onClick={() => {
                        setQuery('')
                        setCategory('')
                      }}
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </>
            }
          />
          <Route
            path="/settings"
            element={
              <Preferences
                value={appearance}
                saved={saved}
                change={(v) => {
                  setAppearance(v)
                  setSaved(saveAppearance(v))
                }}
              />
            }
          />
          {tools.map((t) => (
            <Route key={t.id} path={toolPath(t)} element={<Workspace key={t.id} tool={t} />} />
          ))}
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
      {import.meta.env.PROD && <Update />}
    </>
  )
}
