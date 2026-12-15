import { Command } from '../components/ui/controls'
import { Link, useNavigate } from 'react-router'
import { LayoutGrid, List, Search, Settings, SearchX } from 'lucide-react'
import { useLanguage } from '../i18n/LanguageProvider'
import { Input } from '../components/ui/input'
import { Segments } from '../components/ui/controls'
import { PageHeader } from '../components/patterns/pages'
import { categories, filterTools, toolPath, tools, type Category } from './registry'

const categoryIds = Object.keys(categories) as Category[]
type Selection = Category | ''
export function Sidebar({
  category,
  home,
  settings,
  activePath,
  clear,
}: {
  category: Selection
  home: boolean
  settings: boolean
  activePath: string | undefined
  clear: () => void
}) {
  const { t } = useLanguage()
  return (
    <aside className="sidebar">
      <Link to="/" replace={home && !category} className="brand" onClick={clear}>
        <img alt="" src="/icons/180.png" />
        Sinyuk Shortcuts
      </Link>
      <nav aria-label={t.library}>
        <Link
          to="/"
          replace={home && !category}
          aria-current={home && !category ? 'page' : undefined}
          onClick={clear}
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
              replace={home && name === category}
              state={{ category: name }}
              to="/"
              aria-current={home && name === category ? 'page' : undefined}
              onClick={clear}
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
        state={{ from: activePath, category }}
        replace={settings}
        aria-current={settings ? 'page' : undefined}
      >
        <Settings size={21} />
        {t.settings}
      </Link>
    </aside>
  )
}
export function LibraryScaffold({
  category,
  title,
  query,
  setQuery,
  list,
  setList,
}: {
  category: Selection
  title: string
  query: string
  setQuery: (q: string) => void
  list: boolean
  setList: (list: boolean) => void
}) {
  const { t, locale } = useLanguage()
  const navigate = useNavigate()
  const setCategory = (name: Selection) =>
    navigate('/', { state: { category: name }, replace: name === category })
  const navigation: Selection[] = ['', ...categoryIds]
  const matches = filterTools(query, category)
  return (
    <>
      <PageHeader title={title}>
        <Link className="mobile" to="/settings" state={{ category }} aria-label={t.settings}>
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
              <Command
                key={i}
                title={label}
                aria-label={label}
                aria-pressed={list === !!i}
                onClick={() => setList(!!i)}
              >
                <Icon size={18} />
              </Command>
            )
          })}
        </Segments>
      </PageHeader>
      <nav className="mobile filters" aria-label={t.categories}>
        {navigation.map((name) => (
          <Command key={name} aria-pressed={category === name} onClick={() => setCategory(name)}>
            {name ? t[name] : t.all}
          </Command>
        ))}
      </nav>
      {matches.length ? (
        <div className={list ? 'rows' : 'tiles'}>
          {matches.map((tool) => (
            <Link
              key={tool.id}
              to={toolPath(tool)}
              state={{ category }}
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
          <Command
            onClick={() => {
              setQuery('')
              setCategory('')
            }}
          >
            {t.clear}
          </Command>
        </div>
      )}
    </>
  )
}
