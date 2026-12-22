import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useNavigate } from 'react-router-dom'
import { BarChart, Bar, ResponsiveContainer, XAxis, YAxis, Tooltip } from 'recharts'
import {
  BookOpen,
  CalendarDays,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Gauge,
  GraduationCap,
  LayoutDashboard,
  Library,
  Moon,
  Search,
  Settings,
  Sparkles,
  Sun,
  Target,
  Tv,
  Bike,
  X,
  Menu,
  Trash2,
  Plus,
} from 'lucide-react'
import { getAll, put, remove } from './lib/db'
import type { Anime, Book, CalendarEvent, Course, FuelFill, Goal, KnowledgePage, Maintenance, Manga, MotorcycleExpense, Part, QuickNote, StudySession, Task, Theme, Vehicle } from './types'

const INITIAL_TODAY = new Date()
const INITIAL_TODAY_KEY = INITIAL_TODAY.toISOString().slice(0, 10)

const navSections = [
  {
    label: 'PRINCIPAL',
    items: [
      { label: 'Dashboard', icon: LayoutDashboard, path: '/' },
      { label: 'Calendário', icon: CalendarDays, path: '/calendar' },
      { label: 'Tarefas', icon: CheckSquare, path: '/tasks' },
      { label: 'Metas', icon: Target, path: '/goals' },
    ],
  },
  {
    label: 'BIBLIOTECA',
    items: [
      { label: 'Livros', icon: BookOpen, path: '/books' },
      { label: 'Mangás', icon: Library, path: '/mangas' },
      { label: 'Animes', icon: Tv, path: '/animes' },
    ],
  },
  {
    label: 'PESSOAL',
    items: [{ label: 'Minha Garagem', icon: Bike, path: '/garage' }],
  },
  {
    label: 'CONHECIMENTO',
    items: [
      { label: 'Estudos', icon: GraduationCap, path: '/studies' },
      { label: 'Knowledge Base', icon: Sparkles, path: '/knowledge' },
    ],
  },
  {
    label: 'ANÁLISE',
    items: [{ label: 'Estatísticas', icon: Gauge, path: '/analytics' }],
  },
  {
    label: 'SISTEMA',
    items: [{ label: 'Configurações', icon: Settings, path: '/settings' }],
  },
]

function Sidebar({
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
}: {
  collapsed: boolean
  setCollapsed: (value: boolean) => void
  mobileOpen: boolean
  setMobileOpen: (value: boolean) => void
}) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="brand">
        <div className="brand-mark">N</div>
        {!collapsed && (
          <div>
            <strong>NEXUS</strong>
            <span>Personal Hub</span>
          </div>
        )}
        <button className="mobile-close icon-button" onClick={() => setMobileOpen(false)} aria-label="Fechar menu">
          <X size={18} />
        </button>
      </div>

      <nav>
        {navSections.map((section) => (
          <div className="nav-section" key={section.label}>
            {!collapsed && <div className="nav-label">{section.label}</div>}
            {section.items.map((item) => (
              <NavLink
                to={item.path}
                end={item.path === '/'}
                className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
                title={collapsed ? item.label : undefined}
                onClick={() => setMobileOpen(false)}
                key={item.path}
              >
                <item.icon size={18} strokeWidth={1.8} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <button className="collapse-button" onClick={() => setCollapsed(!collapsed)}>
        {collapsed ? <ChevronRight size={17} /> : <><ChevronLeft size={17} /><span>Recolher</span></>}
      </button>
    </aside>
  )
}

function Topbar({ theme, toggleTheme, openSearch, openMenu }: { theme: Theme; toggleTheme: () => void; openSearch: () => void; openMenu: () => void }) {
  return (
    <header className="topbar">
      <button className="icon-button mobile-menu" onClick={openMenu} aria-label="Abrir menu">
        <Menu size={19} />
      </button>
      <button className="search-trigger" onClick={openSearch}>
        <Search size={17} />
        <span>Buscar em qualquer lugar</span>
        <kbd>Ctrl K</kbd>
      </button>
      <div className="topbar-actions">
        <button className="icon-button" onClick={toggleTheme} aria-label="Alternar tema">
          {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
        </button>
        <div className="avatar">EU</div>
      </div>
    </header>
  )
}

function Dashboard() {
  const [counts, setCounts] = useState({ books: 0, animes: 0, mangas: 0, vehicles: 0, courses: 0, tasks: 0 })
  useEffect(() => {
    Promise.all([
      getAll<Book>('books'),
      getAll<Anime>('animes'),
      getAll<Manga>('mangas'),
      getAll<Vehicle>('vehicles'),
      getAll<Course>('courses'),
      getAll<Task>('tasks'),
    ]).then(([books, animes, mangas, vehicles, courses, tasks]) => {
      setCounts({
        books: books.length,
        animes: animes.filter((item) => item.status === 'Assistindo').length,
        mangas: mangas.length,
        vehicles: vehicles.length,
        courses: courses.filter((item) => item.status === 'Em andamento').length,
        tasks: tasks.filter((item) => item.status !== 'Concluída').length,
      })
    })
  }, [])

  const cards = [
    { title: 'Leituras', icon: BookOpen, value: `${counts.books} livro${counts.books === 1 ? '' : 's'}`, detail: 'Biblioteca pessoal', accent: 'purple' },
    { title: 'Animes', icon: Tv, value: `${counts.animes} assistindo`, detail: 'Lista em acompanhamento', accent: 'pink' },
    { title: 'Mangás', icon: Library, value: `${counts.mangas} acompanhando`, detail: 'Coleção registrada', accent: 'blue' },
    { title: 'Minha Moto', icon: Bike, value: counts.vehicles > 0 ? `${counts.vehicles} veículo${counts.vehicles === 1 ? '' : 's'}` : 'Configure seu veículo', detail: counts.vehicles > 0 ? 'Garagem ativa' : 'Garagem vazia', accent: 'orange' },
    { title: 'Estudos', icon: GraduationCap, value: `${counts.courses} cursos`, detail: 'Cursos em andamento', accent: 'green' },
    { title: 'Produtividade', icon: CheckSquare, value: `${counts.tasks} pendentes`, detail: 'Tarefas abertas', accent: 'cyan' },
  ]

  return (
    <div className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">VISÃO GERAL</p>
          <h1>Bom dia</h1>
        </div>
        <button className="primary-button"><Plus size={17} /> Novo registro</button>
      </div>

      <section className="dashboard-grid">
        {cards.map((card) => (
          <article className="metric-card" key={card.title}>
            <div className={`metric-icon ${card.accent}`}><card.icon size={20} /></div>
            <div className="metric-copy">
              <span>{card.title}</span>
              <strong>{card.value}</strong>
              <small>{card.detail}</small>
            </div>
            <button className="card-menu" aria-label={`Opções de ${card.title}`}>•••</button>
          </article>
        ))}
      </section>

      <section className="content-grid">
        <article className="panel activity-panel">
          <div className="panel-header">
            <div><h2>Atividade recente</h2><p>Seu histórico ainda será criado aqui</p></div>
          </div>
          <div className="empty-state">
            <Clock3 size={28} />
            <strong>Nenhuma atividade recente</strong>
            <span>Comece adicionando um registro em qualquer módulo.</span>
          </div>
        </article>
        <article className="panel">
          <div className="panel-header"><div><h2>Resumo semanal</h2><p>Dados reais cadastrados</p></div></div>
          <div className="weekly-chart">
            {[24, 42, 28, 58, 36, 68, 48].map((height, index) => (
              <div className="bar-column" key={index}>
                <div className="bar-track"><div className="bar" style={{ height: `${height}%` }} /></div>
                <span>{['D', 'S', 'T', 'Q', 'Q', 'S', 'S'][index]}</span>
              </div>
            ))}
          </div>
        </article>
      </section>
    </div>
  )
}

function Books() {
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    getAll<Book>('books').then((items) => setBooks(items)).finally(() => setLoading(false))
  }, [])

  async function addBook(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const book: Book = {
      id: crypto.randomUUID(),
      title: String(form.get('title') || ''),
      author: String(form.get('author') || ''),
      pages: Number(form.get('pages') || 0),
      pagesRead: Number(form.get('pagesRead') || 0),
      status: String(form.get('status') || 'Quero ler') as Book['status'],
      rating: Number(form.get('rating') || 0),
      genre: String(form.get('genre') || ''),
      createdAt: new Date().toISOString(),
    }
    await put('books', book)
    setBooks((current) => [book, ...current])
    setModalOpen(false)
  }

  async function deleteBook(id: string) {
    if (!window.confirm('Excluir este livro?')) return
    await remove('books', id)
    setBooks((current) => current.filter((book) => book.id !== id))
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">BIBLIOTECA</p><h1>Livros</h1></div>
        <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Novo livro</button>
      </div>
      {loading ? (
        <div className="panel skeleton">Carregando biblioteca...</div>
      ) : books.length === 0 ? (
        <div className="panel large-empty">
          <div className="empty-icon"><BookOpen size={30} /></div>
          <h2>Sua biblioteca está vazia</h2>
          <p>Cadastre seu primeiro livro para acompanhar leitura e progresso.</p>
          <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Adicionar livro</button>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((book) => {
            const progress = book.pages > 0 ? Math.min(100, Math.round((book.pagesRead / book.pages) * 100)) : 0
            return (
              <article className="book-card" key={book.id}>
                <div className="book-cover"><BookOpen size={32} /></div>
                <div className="book-info">
                  <span className="status-pill">{book.status}</span>
                  <h3>{book.title}</h3>
                  <p>{book.author}</p>
                  <div className="progress-row"><span>Progresso</span><strong>{progress}%</strong></div>
                  <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
                  <button className="delete-button" onClick={() => deleteBook(book.id)}><Trash2 size={15} /> Excluir</button>
                </div>
              </article>
            )
          })}
        </div>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={addBook}>
            <div className="modal-header"><div><p className="eyebrow">BIBLIOTECA</p><h2>Novo livro</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">
              <label>Título *<input name="title" required placeholder="Nome do livro" /></label>
              <label>Autor<input name="author" placeholder="Autor" /></label>
              <label>Gênero<input name="genre" placeholder="Ex.: Tecnologia" /></label>
              <label>Status<select name="status"><option>Quero ler</option><option>Lendo</option><option>Pausado</option><option>Concluído</option><option>Abandonado</option></select></label>
              <label>Total de páginas<input name="pages" type="number" min="0" placeholder="0" /></label>
              <label>Páginas lidas<input name="pagesRead" type="number" min="0" placeholder="0" /></label>
              <label>Avaliação<select name="rating"><option value="0">Sem avaliação</option><option value="1">1 estrela</option><option value="2">2 estrelas</option><option value="3">3 estrelas</option><option value="4">4 estrelas</option><option value="5">5 estrelas</option></select></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar livro</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function Animes() {
  const [items, setItems] = useState<Anime[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    getAll<Anime>('animes').then(setItems).finally(() => setLoading(false))
  }, [])

  async function addAnime(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const anime: Anime = {
      id: crypto.randomUUID(),
      name: String(form.get('name') || ''),
      genres: String(form.get('genres') || ''),
      status: String(form.get('status') || 'Planejo assistir') as Anime['status'],
      episodesWatched: Number(form.get('episodesWatched') || 0),
      totalEpisodes: Number(form.get('totalEpisodes') || 0),
      rating: Number(form.get('rating') || 0),
      platform: String(form.get('platform') || ''),
      createdAt: new Date().toISOString(),
    }
    await put('animes', anime)
    setItems((current) => [anime, ...current])
    setModalOpen(false)
  }

  async function addEpisode(id: string) {
    const item = items.find((anime) => anime.id === id)
    if (!item || item.episodesWatched >= item.totalEpisodes) return
    const updated = { ...item, episodesWatched: item.episodesWatched + 1 }
    await put('animes', updated)
    setItems((current) => current.map((anime) => anime.id === id ? updated : anime))
  }

  async function deleteAnime(id: string) {
    if (!window.confirm('Excluir este anime?')) return
    await remove('animes', id)
    setItems((current) => current.filter((anime) => anime.id !== id))
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">ENTRETENIMENTO</p><h1>Animes</h1></div>
        <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Novo anime</button>
      </div>
      {loading ? (
        <div className="panel skeleton">Carregando catálogo...</div>
      ) : items.length === 0 ? (
        <div className="panel large-empty">
          <div className="empty-icon"><Tv size={30} /></div>
          <h2>Nenhum anime cadastrado</h2>
          <p>Organize sua lista e acompanhe o progresso por episódio.</p>
          <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Adicionar anime</button>
        </div>
      ) : (
        <div className="catalog-grid">
          {items.map((anime) => {
            const progress = anime.totalEpisodes > 0 ? Math.min(100, Math.round((anime.episodesWatched / anime.totalEpisodes) * 100)) : 0
            const limitReached = anime.totalEpisodes > 0 && anime.episodesWatched >= anime.totalEpisodes
            return (
              <article className="catalog-card" key={anime.id}>
                <div className="catalog-cover"><Tv size={34} /><span>{anime.status}</span></div>
                <div className="catalog-info">
                  <h3>{anime.name}</h3>
                  <p>{anime.genres || 'Gêneros não informados'} · {anime.platform || 'Plataforma não informada'}</p>
                  <div className="progress-row"><span>{anime.episodesWatched} / {anime.totalEpisodes} episódios</span><strong>{progress}%</strong></div>
                  <div className="progress-track"><div style={{ width: `${progress}%` }} /></div>
                  <div className="card-actions">
                    <button className="secondary-button compact" disabled={limitReached} onClick={() => addEpisode(anime.id)}>+1 episódio</button>
                    <button className="delete-button" onClick={() => deleteAnime(anime.id)}><Trash2 size={15} /></button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={addAnime}>
            <div className="modal-header"><div><p className="eyebrow">ENTRETENIMENTO</p><h2>Novo anime</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">
              <label>Nome *<input name="name" required placeholder="Nome do anime" /></label>
              <label>Gêneros<input name="genres" placeholder="Ex.: Ação, Fantasia" /></label>
              <label>Status<select name="status"><option>Planejo assistir</option><option>Assistindo</option><option>Em espera</option><option>Concluído</option><option>Abandonado</option></select></label>
              <label>Plataforma<input name="platform" placeholder="Ex.: Crunchyroll" /></label>
              <label>Total de episódios<input name="totalEpisodes" type="number" min="0" placeholder="0" /></label>
              <label>Episódios assistidos<input name="episodesWatched" type="number" min="0" placeholder="0" /></label>
              <label>Avaliação<select name="rating"><option value="0">Sem avaliação</option><option value="1">1 estrela</option><option value="2">2 estrelas</option><option value="3">3 estrelas</option><option value="4">4 estrelas</option><option value="5">5 estrelas</option></select></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar anime</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function Mangas() {
  const [items, setItems] = useState<Manga[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    getAll<Manga>('mangas').then(setItems).finally(() => setLoading(false))
  }, [])

  async function addManga(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const manga: Manga = {
      id: crypto.randomUUID(),
      name: String(form.get('name') || ''),
      author: String(form.get('author') || ''),
      genres: String(form.get('genres') || ''),
      status: String(form.get('status') || 'Planejo ler') as Manga['status'],
      chaptersRead: Number(form.get('chaptersRead') || 0),
      totalChapters: Number(form.get('totalChapters') || 0),
      volumesOwned: Number(form.get('volumesOwned') || 0),
      totalVolumes: Number(form.get('totalVolumes') || 0),
      rating: Number(form.get('rating') || 0),
      createdAt: new Date().toISOString(),
    }
    await put('mangas', manga)
    setItems((current) => [manga, ...current])
    setModalOpen(false)
  }

  async function deleteManga(id: string) {
    if (!window.confirm('Excluir este mangá?')) return
    await remove('mangas', id)
    setItems((current) => current.filter((manga) => manga.id !== id))
  }

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">COLEÇÃO</p><h1>Mangás</h1></div>
        <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Novo mangá</button>
      </div>
      {loading ? (
        <div className="panel skeleton">Carregando coleção...</div>
      ) : items.length === 0 ? (
        <div className="panel large-empty">
          <div className="empty-icon"><Library size={30} /></div>
          <h2>Nenhum mangá cadastrado</h2>
          <p>Separe o progresso dos capítulos dos volumes físicos da coleção.</p>
          <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Adicionar mangá</button>
        </div>
      ) : (
        <div className="catalog-grid">
          {items.map((manga) => {
            const readingProgress = manga.totalChapters > 0 ? Math.min(100, Math.round((manga.chaptersRead / manga.totalChapters) * 100)) : 0
            const collectionProgress = manga.totalVolumes > 0 ? Math.min(100, Math.round((manga.volumesOwned / manga.totalVolumes) * 100)) : 0
            return (
              <article className="catalog-card" key={manga.id}>
                <div className="catalog-cover manga-cover"><Library size={34} /><span>{manga.status}</span></div>
                <div className="catalog-info">
                  <h3>{manga.name}</h3>
                  <p>{manga.author || 'Autor não informado'} · {manga.genres || 'Sem gênero'}</p>
                  <div className="progress-row"><span>Leitura: {manga.chaptersRead} / {manga.totalChapters} capítulos</span><strong>{readingProgress}%</strong></div>
                  <div className="progress-track"><div style={{ width: `${readingProgress}%` }} /></div>
                  <div className="progress-row collection-progress"><span>Coleção: {manga.volumesOwned} / {manga.totalVolumes} volumes</span><strong>{collectionProgress}%</strong></div>
                  <div className="progress-track collection-track"><div style={{ width: `${collectionProgress}%` }} /></div>
                  <button className="delete-button" onClick={() => deleteManga(manga.id)}><Trash2 size={15} /> Excluir</button>
                </div>
              </article>
            )
          })}
        </div>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={addManga}>
            <div className="modal-header"><div><p className="eyebrow">COLEÇÃO</p><h2>Novo mangá</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">
              <label>Nome *<input name="name" required placeholder="Nome do mangá" /></label>
              <label>Autor<input name="author" placeholder="Autor" /></label>
              <label>Gêneros<input name="genres" placeholder="Ex.: Aventura" /></label>
              <label>Status<select name="status"><option>Planejo ler</option><option>Lendo</option><option>Em pausa</option><option>Concluído</option><option>Abandonado</option></select></label>
              <label>Capítulos lidos<input name="chaptersRead" type="number" min="0" placeholder="0" /></label>
              <label>Total de capítulos<input name="totalChapters" type="number" min="0" placeholder="0" /></label>
              <label>Volumes possuídos<input name="volumesOwned" type="number" min="0" placeholder="0" /></label>
              <label>Total de volumes<input name="totalVolumes" type="number" min="0" placeholder="0" /></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar mangá</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function Garage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [maintenance, setMaintenance] = useState<Maintenance[]>([])
  const [parts, setParts] = useState<Part[]>([])
  const [fuel, setFuel] = useState<FuelFill[]>([])
  const [expenses, setExpenses] = useState<MotorcycleExpense[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'vehicles' | 'maintenance' | 'parts' | 'fuel' | 'expenses'>('vehicles')
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    Promise.all([
      getAll<Vehicle>('vehicles'),
      getAll<Maintenance>('maintenance'),
      getAll<Part>('parts'),
      getAll<FuelFill>('fuel'),
      getAll<MotorcycleExpense>('expenses'),
    ]).then(([vehiclesData, maintenanceData, partsData, fuelData, expensesData]) => {
      setVehicles(vehiclesData)
      setMaintenance(maintenanceData)
      setParts(partsData)
      setFuel(fuelData)
      setExpenses(expensesData)
    }).finally(() => setLoading(false))
  }, [])

  const selectedVehicle = vehicles[0]
  const selectedVehicleMaintenance = maintenance.filter((item) => item.vehicleId === selectedVehicle?.id)
  const selectedVehicleParts = parts.filter((item) => item.vehicleId === selectedVehicle?.id)
  const selectedVehicleFuel = fuel.filter((item) => item.vehicleId === selectedVehicle?.id)
  const selectedVehicleExpenses = expenses.filter((item) => item.vehicleId === selectedVehicle?.id)
  const totalExpenses = selectedVehicleMaintenance.reduce((sum, item) => sum + item.totalCost, 0)
    + selectedVehicleExpenses.reduce((sum, item) => sum + item.value, 0)
    + selectedVehicleParts.filter((item) => item.status !== 'Desejada').reduce((sum, item) => sum + item.price, 0)

  async function saveRecord(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (tab === 'vehicles') {
      const vehicle: Vehicle = {
        id: crypto.randomUUID(),
        manufacturer: String(form.get('manufacturer') || ''),
        model: String(form.get('model') || ''),
        year: Number(form.get('year') || 0),
        nickname: String(form.get('nickname') || ''),
        currentMileage: Number(form.get('currentMileage') || 0),
        acquisitionDate: String(form.get('acquisitionDate') || ''),
        acquisitionValue: Number(form.get('acquisitionValue') || 0),
        observations: String(form.get('observations') || ''),
        createdAt: new Date().toISOString(),
      }
      await put('vehicles', vehicle)
      setVehicles((current) => [vehicle, ...current])
    } else if (tab === 'maintenance' && selectedVehicle) {
      const laborCost = Number(form.get('laborCost') || 0)
      const partsCost = Number(form.get('partsCost') || 0)
      const record: Maintenance = {
        id: crypto.randomUUID(),
        vehicleId: selectedVehicle.id,
        type: String(form.get('type') || 'Outros'),
        date: String(form.get('date') || ''),
        mileage: Number(form.get('mileage') || 0),
        description: String(form.get('description') || ''),
        workshop: String(form.get('workshop') || ''),
        laborCost,
        partsCost,
        totalCost: laborCost + partsCost,
        nextMaintenance: String(form.get('nextMaintenance') || ''),
        observations: String(form.get('observations') || ''),
        createdAt: new Date().toISOString(),
      }
      await put('maintenance', record)
      setMaintenance((current) => [record, ...current])
    } else if (tab === 'parts' && selectedVehicle) {
      const record: Part = {
        id: crypto.randomUUID(),
        vehicleId: selectedVehicle.id,
        name: String(form.get('name') || ''),
        manufacturer: String(form.get('manufacturer') || ''),
        code: String(form.get('code') || ''),
        category: String(form.get('category') || ''),
        price: Number(form.get('price') || 0),
        purchaseDate: String(form.get('purchaseDate') || ''),
        store: String(form.get('store') || ''),
        warranty: String(form.get('warranty') || ''),
        status: String(form.get('status') || 'Desejada') as Part['status'],
        createdAt: new Date().toISOString(),
      }
      await put('parts', record)
      setParts((current) => [record, ...current])
    } else if (tab === 'fuel' && selectedVehicle) {
      const liters = Number(form.get('liters') || 0)
      const pricePerLiter = Number(form.get('pricePerLiter') || 0)
      const record: FuelFill = {
        id: crypto.randomUUID(),
        vehicleId: selectedVehicle.id,
        date: String(form.get('date') || ''),
        mileage: Number(form.get('mileage') || 0),
        liters,
        pricePerLiter,
        totalValue: liters * pricePerLiter,
        fuelType: String(form.get('fuelType') || 'Gasolina'),
        station: String(form.get('station') || ''),
        fullTank: form.get('fullTank') === 'on',
        createdAt: new Date().toISOString(),
      }
      await put('fuel', record)
      setFuel((current) => [record, ...current])
    } else if (tab === 'expenses' && selectedVehicle) {
      const record: MotorcycleExpense = {
        id: crypto.randomUUID(),
        vehicleId: selectedVehicle.id,
        category: String(form.get('category') || 'Outro') as MotorcycleExpense['category'],
        date: String(form.get('date') || ''),
        description: String(form.get('description') || ''),
        value: Number(form.get('value') || 0),
        createdAt: new Date().toISOString(),
      }
      await put('expenses', record)
      setExpenses((current) => [record, ...current])
    }
    setModalOpen(false)
  }

  async function deleteVehicle(id: string) {
    if (!window.confirm('Excluir esta motocicleta?')) return
    await remove('vehicles', id)
    setVehicles((current) => current.filter((vehicle) => vehicle.id !== id))
  }

  function modalFields() {
    if (tab === 'vehicles') return (
      <>
        <label>Fabricante *<input name="manufacturer" required placeholder="Ex.: Yamaha" /></label>
        <label>Modelo *<input name="model" required placeholder="Ex.: Crosser 150" /></label>
        <label>Ano<input name="year" type="number" min="1900" placeholder="2025" /></label>
        <label>Apelido<input name="nickname" placeholder="Minha moto" /></label>
        <label>Quilometragem atual<input name="currentMileage" type="number" min="0" placeholder="0" /></label>
        <label>Data de aquisição<input name="acquisitionDate" type="date" /></label>
        <label>Valor de aquisição<input name="acquisitionValue" type="number" min="0" step="0.01" placeholder="0,00" /></label>
        <label>Observações<input name="observations" placeholder="Detalhes do veículo" /></label>
      </>
    )
    if (tab === 'maintenance') return (
      <>
        <label>Tipo<select name="type"><option>Troca de óleo</option><option>Filtro de ar</option><option>Kit relação</option><option>Pneus</option><option>Freios</option><option>Suspensão</option><option>Bateria</option><option>Revisão geral</option><option>Outros</option></select></label>
        <label>Data<input name="date" type="date" /></label>
        <label>Quilometragem<input name="mileage" type="number" min="0" /></label>
        <label>Descrição<input name="description" placeholder="Serviço realizado" /></label>
        <label>Oficina<input name="workshop" placeholder="Nome da oficina" /></label>
        <label>Mão de obra<input name="laborCost" type="number" min="0" step="0.01" /></label>
        <label>Peças<input name="partsCost" type="number" min="0" step="0.01" /></label>
        <label>Próxima manutenção<input name="nextMaintenance" type="text" placeholder="Ex.: 15.000 km" /></label>
        <label className="full-field">Observações<input name="observations" /></label>
      </>
    )
    if (tab === 'parts') return (
      <>
        <label>Nome *<input name="name" required /></label>
        <label>Fabricante<input name="manufacturer" /></label>
        <label>Código da peça<input name="code" /></label>
        <label>Categoria<input name="category" /></label>
        <label>Preço<input name="price" type="number" min="0" step="0.01" /></label>
        <label>Data da compra<input name="purchaseDate" type="date" /></label>
        <label>Loja<input name="store" /></label>
        <label>Garantia<input name="warranty" /></label>
        <label>Status<select name="status"><option>Desejada</option><option>Comprada</option><option>Em estoque</option><option>Instalada</option><option>Substituída</option></select></label>
      </>
    )
    if (tab === 'fuel') return (
      <>
        <label>Data<input name="date" type="date" /></label>
        <label>Quilometragem<input name="mileage" type="number" min="0" /></label>
        <label>Litros<input name="liters" type="number" min="0" step="0.01" /></label>
        <label>Preço por litro<input name="pricePerLiter" type="number" min="0" step="0.001" /></label>
        <label>Combustível<select name="fuelType"><option>Gasolina</option><option>Etanol</option><option>Diesel</option></select></label>
        <label>Posto<input name="station" /></label>
        <label className="checkbox-field"><input name="fullTank" type="checkbox" /> Tanque completo</label>
      </>
    )
    return (
      <>
        <label>Categoria<select name="category"><option>Abastecimento</option><option>Manutenção</option><option>Peça</option><option>Acessório</option><option>Seguro</option><option>Documentação</option><option>Outro</option></select></label>
        <label>Data<input name="date" type="date" /></label>
        <label>Descrição<input name="description" /></label>
        <label>Valor<input name="value" type="number" min="0" step="0.01" /></label>
      </>
    )
  }

  const tabLabels = { vehicles: 'Motocicletas', maintenance: 'Manutenções', parts: 'Peças', fuel: 'Abastecimentos', expenses: 'Despesas' }

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">PESSOAL</p><h1>Minha Garagem</h1></div>
        <button className="primary-button" onClick={() => setModalOpen(true)} disabled={tab !== 'vehicles' && !selectedVehicle}>
          <Plus size={17} /> Novo registro
        </button>
      </div>
      {loading ? (
        <div className="panel skeleton">Carregando garagem...</div>
      ) : (
        <>
          {selectedVehicle && (
            <section className="garage-summary">
              <div className="garage-bike"><div className="bike-icon"><Bike size={30} /></div><div><span>Motocicleta ativa</span><strong>{selectedVehicle.nickname || `${selectedVehicle.manufacturer} ${selectedVehicle.model}`}</strong><small>{selectedVehicle.year} · {selectedVehicle.currentMileage.toLocaleString('pt-BR')} km</small></div></div>
              <div className="garage-stat"><span>Gastos registrados</span><strong>R$ {totalExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></div>
              <div className="garage-stat"><span>Abastecimentos</span><strong>{selectedVehicleFuel.length}</strong></div>
              <div className="garage-stat"><span>Manutenções</span><strong>{selectedVehicleMaintenance.length}</strong></div>
            </section>
          )}
          <div className="garage-tabs">
            {(Object.keys(tabLabels) as Array<keyof typeof tabLabels>).map((key) => (
              <button key={key} className={tab === key ? 'active' : ''} onClick={() => setTab(key)}>{tabLabels[key]}</button>
            ))}
          </div>
          {!selectedVehicle && tab === 'vehicles' ? (
            <div className="panel large-empty"><div className="empty-icon"><Bike size={30} /></div><h2>Cadastre sua primeira motocicleta</h2><p>Comece pela Yamaha Crosser 150 ou adicione outro veículo.</p><button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Cadastrar moto</button></div>
          ) : (
            <div className="panel garage-list">
              {tab === 'vehicles' && (vehicles.length === 0 ? <div className="garage-empty">Nenhuma motocicleta cadastrada.</div> : vehicles.map((vehicle) => (
                <article className="garage-row" key={vehicle.id}><div className="row-icon"><Bike size={18} /></div><div className="row-main"><strong>{vehicle.nickname || `${vehicle.manufacturer} ${vehicle.model}`}</strong><span>{vehicle.manufacturer} {vehicle.model} · {vehicle.year}</span></div><strong>{vehicle.currentMileage.toLocaleString('pt-BR')} km</strong><button className="delete-button" onClick={() => deleteVehicle(vehicle.id)}><Trash2 size={15} /></button></article>
              )))}
              {tab === 'maintenance' && (selectedVehicleMaintenance.length === 0 ? <div className="garage-empty">Nenhuma manutenção registrada.</div> : selectedVehicleMaintenance.map((item) => (
                <article className="garage-row" key={item.id}><div className="row-icon"><Gauge size={18} /></div><div className="row-main"><strong>{item.type}</strong><span>{item.date} · {item.mileage.toLocaleString('pt-BR')} km · {item.workshop}</span></div><strong>R$ {item.totalCost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></article>
              )))}
              {tab === 'parts' && (selectedVehicleParts.length === 0 ? <div className="garage-empty">Nenhuma peça registrada.</div> : selectedVehicleParts.map((item) => (
                <article className="garage-row" key={item.id}><div className="row-icon"><Library size={18} /></div><div className="row-main"><strong>{item.name}</strong><span>{item.category} · {item.status}</span></div><strong>R$ {item.price.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></article>
              )))}
              {tab === 'fuel' && (selectedVehicleFuel.length === 0 ? <div className="garage-empty">Nenhum abastecimento registrado.</div> : selectedVehicleFuel.map((item) => (
                <article className="garage-row" key={item.id}><div className="row-icon"><Gauge size={18} /></div><div className="row-main"><strong>{item.liters.toLocaleString('pt-BR')} L · {item.fuelType}</strong><span>{item.date} · {item.mileage.toLocaleString('pt-BR')} km · {item.station}</span></div><strong>R$ {item.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></article>
              )))}
              {tab === 'expenses' && (selectedVehicleExpenses.length === 0 ? <div className="garage-empty">Nenhuma despesa registrada.</div> : selectedVehicleExpenses.map((item) => (
                <article className="garage-row" key={item.id}><div className="row-icon"><Gauge size={18} /></div><div className="row-main"><strong>{item.description || item.category}</strong><span>{item.category} · {item.date}</span></div><strong>R$ {item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></article>
              )))}
            </div>
          )}
        </>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={saveRecord}>
            <div className="modal-header"><div><p className="eyebrow">MINHA GARAGEM</p><h2>Novo registro: {tabLabels[tab]}</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">{modalFields()}</div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function Studies() {
  const [courses, setCourses] = useState<Course[]>([])
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [sessionModalOpen, setSessionModalOpen] = useState(false)
  const [tab, setTab] = useState<'courses' | 'sessions'>('courses')

  useEffect(() => {
    Promise.all([getAll<Course>('courses'), getAll<StudySession>('studySessions')])
      .then(([courseData, sessionData]) => {
        setCourses(courseData)
        setSessions(sessionData)
      })
      .finally(() => setLoading(false))
  }, [])

  async function addCourse(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const course: Course = {
      id: crypto.randomUUID(),
      name: String(form.get('name') || ''),
      platform: String(form.get('platform') || ''),
      instructor: String(form.get('instructor') || ''),
      area: String(form.get('area') || ''),
      workload: Number(form.get('workload') || 0),
      progress: Number(form.get('progress') || 0),
      status: String(form.get('status') || 'Planejado') as Course['status'],
      startDate: String(form.get('startDate') || ''),
      conclusionDate: String(form.get('conclusionDate') || ''),
      link: String(form.get('link') || ''),
      notes: String(form.get('notes') || ''),
      createdAt: new Date().toISOString(),
    }
    await put('courses', course)
    setCourses((current) => [course, ...current])
    setModalOpen(false)
  }

  async function addSession(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (courses.length === 0) return
    const form = new FormData(event.currentTarget)
    const session: StudySession = {
      id: crypto.randomUUID(),
      courseId: String(form.get('courseId') || courses[0].id),
      date: String(form.get('date') || new Date().toISOString().slice(0, 10)),
      durationMinutes: Number(form.get('durationMinutes') || 0),
      topic: String(form.get('topic') || ''),
      createdAt: new Date().toISOString(),
    }
    await put('studySessions', session)
    setSessions((current) => [session, ...current])
    setSessionModalOpen(false)
  }

  async function deleteCourse(id: string) {
    if (!window.confirm('Excluir este curso?')) return
    await remove('courses', id)
    setCourses((current) => current.filter((course) => course.id !== id))
  }

  const totalMinutes = sessions.reduce((sum, session) => sum + session.durationMinutes, 0)

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">CONHECIMENTO</p><h1>Estudos</h1></div>
        <button className="primary-button" onClick={() => tab === 'courses' ? setModalOpen(true) : setSessionModalOpen(true)} disabled={tab === 'sessions' && courses.length === 0}>
          <Plus size={17} /> {tab === 'courses' ? 'Novo curso' : 'Registrar sessão'}
        </button>
      </div>
      {loading ? (
        <div className="panel skeleton">Carregando estudos...</div>
      ) : (
        <>
          <section className="study-summary">
            <div><span>Cursos cadastrados</span><strong>{courses.length}</strong></div>
            <div><span>Em andamento</span><strong>{courses.filter((course) => course.status === 'Em andamento').length}</strong></div>
            <div><span>Horas estudadas</span><strong>{(totalMinutes / 60).toFixed(1)}h</strong></div>
          </section>
          <div className="garage-tabs">
            <button className={tab === 'courses' ? 'active' : ''} onClick={() => setTab('courses')}>Cursos</button>
            <button className={tab === 'sessions' ? 'active' : ''} onClick={() => setTab('sessions')}>Histórico de sessões</button>
          </div>
          {tab === 'courses' ? (
            courses.length === 0 ? (
              <div className="panel large-empty"><div className="empty-icon"><GraduationCap size={30} /></div><h2>Nenhum curso cadastrado</h2><p>Adicione cursos de Ciência da Computação, Linux, redes, DevOps e outras áreas.</p><button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Adicionar curso</button></div>
            ) : (
              <div className="course-grid">
                {courses.map((course) => (
                  <article className="course-card" key={course.id}>
                    <div className="course-header"><span>{course.area || 'Estudos'}</span><button className="icon-button compact-icon" onClick={() => deleteCourse(course.id)} aria-label="Excluir curso"><Trash2 size={14} /></button></div>
                    <h3>{course.name}</h3>
                    <p>{course.platform || 'Plataforma não informada'} · {course.instructor || 'Instrutor não informado'}</p>
                    <div className="progress-row"><span>{course.status}</span><strong>{course.progress}%</strong></div>
                    <div className="progress-track"><div style={{ width: `${Math.min(100, course.progress)}%` }} /></div>
                  </article>
                ))}
              </div>
            )
          ) : (
            sessions.length === 0 ? (
              <div className="panel large-empty"><div className="empty-icon"><Clock3 size={30} /></div><h2>Nenhuma sessão registrada</h2><p>Cadastre seu tempo de estudo por curso.</p></div>
            ) : (
              <div className="panel garage-list">
                {sessions.map((session) => {
                  const course = courses.find((item) => item.id === session.courseId)
                  return <article className="garage-row" key={session.id}><div className="row-icon"><Clock3 size={18} /></div><div className="row-main"><strong>{session.topic || 'Sessão de estudo'}</strong><span>{course?.name || 'Curso'} · {session.date}</span></div><strong>{session.durationMinutes} min</strong></article>
                })}
              </div>
            )
          )}
        </>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={addCourse}>
            <div className="modal-header"><div><p className="eyebrow">CONHECIMENTO</p><h2>Novo curso</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">
              <label>Nome *<input name="name" required /></label><label>Plataforma<input name="platform" /></label>
              <label>Instrutor<input name="instructor" /></label><label>Área<input name="area" placeholder="Ex.: Linux" /></label>
              <label>Carga horária (h)<input name="workload" type="number" min="0" /></label><label>Progresso (%)<input name="progress" type="number" min="0" max="100" /></label>
              <label>Status<select name="status"><option>Planejado</option><option>Em andamento</option><option>Concluído</option><option>Pausado</option></select></label><label>Início<input name="startDate" type="date" /></label>
              <label>Conclusão<input name="conclusionDate" type="date" /></label><label>Link<input name="link" type="url" /></label>
              <label className="full-field">Anotações<input name="notes" /></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar curso</button></div>
          </form>
        </div>
      )}
      {sessionModalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSessionModalOpen(false)}>
          <form className="modal" onSubmit={addSession}>
            <div className="modal-header"><div><p className="eyebrow">CONHECIMENTO</p><h2>Nova sessão de estudo</h2></div><button type="button" className="icon-button" onClick={() => setSessionModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">
              <label>Curso<select name="courseId">{courses.map((course) => <option value={course.id} key={course.id}>{course.name}</option>)}</select></label>
              <label>Data<input name="date" type="date" defaultValue={INITIAL_TODAY_KEY} /></label>
              <label>Duração (minutos)<input name="durationMinutes" type="number" min="1" required /></label>
              <label>Tópico<input name="topic" required /></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setSessionModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar sessão</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function Knowledge() {
  const [pages, setPages] = useState<KnowledgePage[]>([])
  const [notes, setNotes] = useState<QuickNote[]>([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'knowledge' | 'quick'>('knowledge')
  const [modalOpen, setModalOpen] = useState(false)
  const [query, setQuery] = useState('')

  useEffect(() => {
    Promise.all([getAll<KnowledgePage>('knowledgePages'), getAll<QuickNote>('quickNotes')])
      .then(([pageData, noteData]) => { setPages(pageData); setNotes(noteData) })
      .finally(() => setLoading(false))
  }, [])

  async function saveRecord(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (tab === 'knowledge') {
      const page: KnowledgePage = {
        id: crypto.randomUUID(), title: String(form.get('title') || ''), content: String(form.get('content') || ''),
        tags: String(form.get('tags') || ''), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
      }
      await put('knowledgePages', page)
      setPages((current) => [page, ...current])
    } else {
      const note: QuickNote = {
        id: crypto.randomUUID(), title: String(form.get('title') || ''), content: String(form.get('content') || ''),
        tags: String(form.get('tags') || ''), createdAt: new Date().toISOString(),
      }
      await put('quickNotes', note)
      setNotes((current) => [note, ...current])
    }
    setModalOpen(false)
  }

  const normalizedQuery = query.trim().toLowerCase()
  const filteredPages = pages.filter((page) => `${page.title} ${page.content} ${page.tags}`.toLowerCase().includes(normalizedQuery))
  const filteredNotes = notes.filter((note) => `${note.title} ${note.content} ${note.tags}`.toLowerCase().includes(normalizedQuery))

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">CONHECIMENTO</p><h1>Knowledge Base</h1></div>
        <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Nova {tab === 'knowledge' ? 'página' : 'nota'}</button>
      </div>
      {loading ? <div className="panel skeleton">Carregando conhecimento...</div> : (
        <>
          <div className="knowledge-toolbar">
            <div className="garage-tabs"><button className={tab === 'knowledge' ? 'active' : ''} onClick={() => setTab('knowledge')}>Knowledge Base</button><button className={tab === 'quick' ? 'active' : ''} onClick={() => setTab('quick')}>Quick Notes</button></div>
            <div className="knowledge-search"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por título, conteúdo ou tag" /></div>
          </div>
          {tab === 'knowledge' ? (
            filteredPages.length === 0 ? <div className="panel large-empty"><div className="empty-icon"><Sparkles size={30} /></div><h2>{query ? 'Nenhum resultado encontrado' : 'Knowledge Base vazia'}</h2><p>Documente comandos, tutoriais e procedimentos técnicos.</p></div> :
              <div className="knowledge-grid">{filteredPages.map((page) => <article className="knowledge-card" key={page.id}><span>{page.tags || 'Sem tags'}</span><h3>{page.title}</h3><p>{page.content}</p></article>)}</div>
          ) : (
            filteredNotes.length === 0 ? <div className="panel large-empty"><div className="empty-icon"><Sparkles size={30} /></div><h2>{query ? 'Nenhum resultado encontrado' : 'Nenhuma Quick Note'}</h2><p>Capture ideias, lembretes e links rapidamente.</p></div> :
              <div className="knowledge-grid">{filteredNotes.map((note) => <article className="knowledge-card" key={note.id}><span>{note.tags || 'Sem tags'}</span><h3>{note.title}</h3><p>{note.content}</p></article>)}</div>
          )}
        </>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={saveRecord}>
            <div className="modal-header"><div><p className="eyebrow">CONHECIMENTO</p><h2>{tab === 'knowledge' ? 'Nova página' : 'Nova Quick Note'}</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid"><label>Título *<input name="title" required /></label><label>Tags<input name="tags" placeholder="linux, docker, tutorial" /></label><label className="full-field">Conteúdo<textarea name="content" rows={8} /></label></div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [view, setView] = useState<'kanban' | 'list'>('kanban')

  useEffect(() => {
    getAll<Task>('tasks').then(setTasks).finally(() => setLoading(false))
  }, [])

  async function addTask(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const task: Task = {
      id: crypto.randomUUID(),
      title: String(form.get('title') || ''),
      description: String(form.get('description') || ''),
      priority: String(form.get('priority') || 'Média') as Task['priority'],
      status: String(form.get('status') || 'Pendente') as Task['status'],
      dueDate: String(form.get('dueDate') || ''),
      tags: String(form.get('tags') || ''),
      module: String(form.get('module') || ''),
      recurrence: String(form.get('recurrence') || 'Não repetir'),
      createdAt: new Date().toISOString(),
    }
    await put('tasks', task)
    setTasks((current) => [task, ...current])
    setModalOpen(false)
  }

  async function completeTask(id: string) {
    const task = tasks.find((item) => item.id === id)
    if (!task) return
    const updated: Task = task.status === 'Concluída'
      ? { ...task, status: 'Pendente', completedAt: undefined }
      : { ...task, status: 'Concluída', completedAt: new Date().toISOString() }
    await put('tasks', updated)
    setTasks((current) => current.map((item) => item.id === id ? updated : item))
  }

  async function deleteTask(id: string) {
    if (!window.confirm('Excluir esta tarefa?')) return
    await remove('tasks', id)
    setTasks((current) => current.filter((task) => task.id !== id))
  }

  const columns: Task['status'][] = ['Pendente', 'Em andamento', 'Concluída']

  return (
    <div className="page">
      <div className="page-heading">
        <div><p className="eyebrow">PRODUTIVIDADE</p><h1>Tarefas</h1></div>
        <button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Nova tarefa</button>
      </div>
      {loading ? <div className="panel skeleton">Carregando tarefas...</div> : (
        <>
          <div className="view-toolbar">
            <div className="garage-tabs"><button className={view === 'kanban' ? 'active' : ''} onClick={() => setView('kanban')}>Kanban</button><button className={view === 'list' ? 'active' : ''} onClick={() => setView('list')}>Lista</button></div>
          </div>
          {tasks.length === 0 ? (
            <div className="panel large-empty"><div className="empty-icon"><CheckSquare size={30} /></div><h2>Nenhuma tarefa criada</h2><p>Organize estudos, leituras, manutenção e compromissos em um só lugar.</p><button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Criar tarefa</button></div>
          ) : view === 'kanban' ? (
            <div className="kanban-grid">
              {columns.map((column) => (
                <section className="kanban-column" key={column}>
                  <div className="kanban-header"><span>{column}</span><strong>{tasks.filter((task) => task.status === column).length}</strong></div>
                  {tasks.filter((task) => task.status === column).map((task) => (
                    <article className="task-card" key={task.id}>
                      <div className="task-card-top"><span className={`priority ${task.priority.toLowerCase()}`}>{task.priority}</span><button className="delete-button" onClick={() => deleteTask(task.id)}><Trash2 size={14} /></button></div>
                      <h3>{task.title}</h3>
                      {task.description && <p>{task.description}</p>}
                      <div className="task-meta"><span>{task.dueDate || 'Sem prazo'}</span><span>{task.tags || task.module}</span></div>
                      <button className="task-check" onClick={() => completeTask(task.id)}>{task.status === 'Concluída' ? 'Reabrir tarefa' : 'Concluir tarefa'} <CheckSquare size={14} /></button>
                    </article>
                  ))}
                </section>
              ))}
            </div>
          ) : (
            <div className="panel garage-list">
              {tasks.map((task) => (
                <article className="garage-row" key={task.id}>
                  <button className={`task-list-check ${task.status === 'Concluída' ? 'checked' : ''}`} onClick={() => completeTask(task.id)}><CheckSquare size={16} /></button>
                  <div className="row-main"><strong>{task.title}</strong><span>{task.priority} · {task.status} · {task.dueDate || 'Sem prazo'}</span></div>
                  <button className="delete-button" onClick={() => deleteTask(task.id)}><Trash2 size={15} /></button>
                </article>
              ))}
            </div>
          )}
        </>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={addTask}>
            <div className="modal-header"><div><p className="eyebrow">PRODUTIVIDADE</p><h2>Nova tarefa</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">
              <label>Título *<input name="title" required /></label><label>Prazo<input name="dueDate" type="date" /></label>
              <label>Prioridade<select name="priority"><option>Baixa</option><option selected>Média</option><option>Alta</option><option>Urgente</option></select></label>
              <label>Status<select name="status"><option>Pendente</option><option>Em andamento</option><option>Concluída</option></select></label>
              <label>Módulo<input name="module" placeholder="Estudos, Livros..." /></label><label>Tags<input name="tags" /></label>
              <label>Recorrência<select name="recurrence"><option>Não repetir</option><option>Diária</option><option>Semanal</option><option>Mensal</option></select></label>
              <label className="full-field">Descrição<textarea name="description" rows={4} /></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar tarefa</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function GoalsPage() {
  const [goals, setGoals] = useState<Goal[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)

  useEffect(() => {
    getAll<Goal>('goals').then(setGoals).finally(() => setLoading(false))
  }, [])

  async function addGoal(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const goal: Goal = {
      id: crypto.randomUUID(),
      title: String(form.get('title') || ''),
      area: String(form.get('area') || ''),
      period: String(form.get('period') || 'Mensal') as Goal['period'],
      target: Number(form.get('target') || 0),
      progress: Number(form.get('progress') || 0),
      unit: String(form.get('unit') || ''),
      dueDate: String(form.get('dueDate') || ''),
      createdAt: new Date().toISOString(),
    }
    await put('goals', goal)
    setGoals((current) => [goal, ...current])
    setModalOpen(false)
  }

  async function deleteGoal(id: string) {
    if (!window.confirm('Excluir esta meta?')) return
    await remove('goals', id)
    setGoals((current) => current.filter((goal) => goal.id !== id))
  }

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">PRODUTIVIDADE</p><h1>Metas</h1></div><button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Nova meta</button></div>
      {loading ? <div className="panel skeleton">Carregando metas...</div> : goals.length === 0 ? (
        <div className="panel large-empty"><div className="empty-icon"><Target size={30} /></div><h2>Nenhuma meta criada</h2><p>Defina objetivos diarios, semanais, mensais ou anuais por área.</p><button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Criar meta</button></div>
      ) : (
        <div className="goal-grid">{goals.map((goal) => {
          const percent = goal.target > 0 ? Math.min(100, Math.round((goal.progress / goal.target) * 100)) : 0
          return <article className="goal-card" key={goal.id}><div className="goal-card-top"><span>{goal.area || 'Geral'} · {goal.period}</span><button className="delete-button" onClick={() => deleteGoal(goal.id)}><Trash2 size={14} /></button></div><h3>{goal.title}</h3><div className="progress-row"><span>{goal.progress} / {goal.target} {goal.unit}</span><strong>{percent}%</strong></div><div className="progress-track"><div style={{ width: `${percent}%` }} /></div></article>
        })}</div>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={addGoal}>
            <div className="modal-header"><div><p className="eyebrow">PRODUTIVIDADE</p><h2>Nova meta</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">
              <label>Título *<input name="title" required /></label><label>Área<input name="area" placeholder="Livros, Estudos..." /></label>
              <label>Período<select name="period"><option>Diária</option><option>Semanal</option><option selected>Mensal</option><option>Anual</option></select></label><label>Prazo<input name="dueDate" type="date" /></label>
              <label>Valor alvo<input name="target" type="number" min="0" required /></label><label>Progresso atual<input name="progress" type="number" min="0" /></label>
              <label className="full-field">Unidade<input name="unit" placeholder="livros, páginas, horas..." /></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar meta</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [month, setMonth] = useState(INITIAL_TODAY)

  useEffect(() => {
    getAll<CalendarEvent>('calendarEvents').then(setEvents).finally(() => setLoading(false))
  }, [])

  async function addEvent(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const calendarEvent: CalendarEvent = {
      id: crypto.randomUUID(),
      title: String(form.get('title') || ''),
      date: String(form.get('date') || ''),
      time: String(form.get('time') || ''),
      category: String(form.get('category') || 'Personalizado') as CalendarEvent['category'],
      description: String(form.get('description') || ''),
      createdAt: new Date().toISOString(),
    }
    await put('calendarEvents', calendarEvent)
    setEvents((current) => [calendarEvent, ...current])
    setModalOpen(false)
  }

  async function deleteEvent(id: string) {
    if (!window.confirm('Excluir este evento?')) return
    await remove('calendarEvents', id)
    setEvents((current) => current.filter((event) => event.id !== id))
  }

  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1)
  const lastDay = new Date(month.getFullYear(), month.getMonth() + 1, 0)
  const days: Array<Date | null> = []
  for (let i = 0; i < firstDay.getDay(); i++) days.push(null)
  for (let day = 1; day <= lastDay.getDate(); day++) days.push(new Date(month.getFullYear(), month.getMonth(), day))
  const monthName = month.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">PLANEJAMENTO</p><h1>Calendário</h1></div><button className="primary-button" onClick={() => setModalOpen(true)}><Plus size={17} /> Novo evento</button></div>
      {loading ? <div className="panel skeleton">Carregando calendário...</div> : (
        <div className="calendar-panel panel">
          <div className="calendar-header"><button className="icon-button" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1))}><ChevronLeft size={16} /></button><h2>{monthName}</h2><button className="icon-button" onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1))}><ChevronRight size={16} /></button></div>
          <div className="calendar-weekdays">{['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((day) => <span key={day}>{day}</span>)}</div>
          <div className="calendar-grid">{days.map((day, index) => {
            const dateKey = day ? day.toISOString().slice(0, 10) : ''
            const dayEvents = events.filter((event) => event.date === dateKey)
            return <div className={`calendar-day ${day ? '' : 'empty'}`} key={index}>{day && <><strong>{day.getDate()}</strong>{dayEvents.map((event) => <button className={`calendar-event ${event.category.toLowerCase()}`} key={event.id} onClick={() => deleteEvent(event.id)} title="Clique para excluir">{event.time && `${event.time} `}{event.title}</button>)}</>}</div>
          })}</div>
        </div>
      )}
      {modalOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setModalOpen(false)}>
          <form className="modal" onSubmit={addEvent}>
            <div className="modal-header"><div><p className="eyebrow">PLANEJAMENTO</p><h2>Novo evento</h2></div><button type="button" className="icon-button" onClick={() => setModalOpen(false)}><X size={18} /></button></div>
            <div className="form-grid">
              <label>Título *<input name="title" required /></label><label>Categoria<select name="category"><option>Estudos</option><option>Leitura</option><option>Manutenção</option><option>Tarefa</option><option>Meta</option><option>Personalizado</option></select></label>
              <label>Data<input name="date" type="date" required /></label><label>Hora<input name="time" type="time" /></label>
              <label className="full-field">Descrição<textarea name="description" rows={4} /></label>
            </div>
            <div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setModalOpen(false)}>Cancelar</button><button type="submit" className="primary-button">Salvar evento</button></div>
          </form>
        </div>
      )}
    </div>
  )
}

function Analytics() {
  const [data, setData] = useState({ books: [] as Book[], animes: [] as Anime[], mangas: [] as Manga[], courses: [] as Course[], maintenance: [] as Maintenance[], fuel: [] as FuelFill[], expenses: [] as MotorcycleExpense[] })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getAll<Book>('books'), getAll<Anime>('animes'), getAll<Manga>('mangas'), getAll<Course>('courses'),
      getAll<Maintenance>('maintenance'), getAll<FuelFill>('fuel'), getAll<MotorcycleExpense>('expenses'),
    ]).then(([books, animes, mangas, courses, maintenance, fuel, expenses]) => {
      setData({ books, animes, mangas, courses, maintenance, fuel, expenses })
    }).finally(() => setLoading(false))
  }, [])

  const readingByStatus = ['Quero ler', 'Lendo', 'Concluído', 'Pausado', 'Abandonado'].map((status) => ({
    name: status,
    value: data.books.filter((book) => book.status === status).length,
  }))
  const entertainment = [
    { name: 'Animes', value: data.animes.reduce((sum, anime) => sum + anime.episodesWatched, 0) },
    { name: 'Mangás', value: data.mangas.reduce((sum, manga) => sum + manga.chaptersRead, 0) },
  ]
  const studies = [
    { name: 'Cursos', value: data.courses.length },
    { name: 'Concluídos', value: data.courses.filter((course) => course.status === 'Concluído').length },
  ]
  const garageCosts = [
    { name: 'Manutenção', value: data.maintenance.reduce((sum, item) => sum + item.totalCost, 0) },
    { name: 'Abastecimento', value: data.fuel.reduce((sum, item) => sum + item.totalValue, 0) },
    { name: 'Outros', value: data.expenses.reduce((sum, item) => sum + item.value, 0) },
  ]

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">ANÁLISE</p><h1>Estatísticas</h1></div></div>
      {loading ? <div className="panel skeleton">Calculando estatísticas...</div> : (
        <div className="analytics-grid">
          <article className="panel chart-card"><div className="panel-header"><div><h2>Biblioteca</h2><p>Livros por status</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={readingByStatus}><XAxis dataKey="name" tick={{ fill: '#9293a1', fontSize: 9 }} /><YAxis allowDecimals={false} tick={{ fill: '#9293a1', fontSize: 9 }} /><Tooltip /><Bar dataKey="value" fill="#8b5cf6" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></article>
          <article className="panel chart-card"><div className="panel-header"><div><h2>Entretenimento</h2><p>Progresso registrado</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={entertainment}><XAxis dataKey="name" tick={{ fill: '#9293a1', fontSize: 9 }} /><YAxis allowDecimals={false} tick={{ fill: '#9293a1', fontSize: 9 }} /><Tooltip /><Bar dataKey="value" fill="#82aef4" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></article>
          <article className="panel chart-card"><div className="panel-header"><div><h2>Estudos</h2><p>Visão geral dos cursos</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={studies}><XAxis dataKey="name" tick={{ fill: '#9293a1', fontSize: 9 }} /><YAxis allowDecimals={false} tick={{ fill: '#9293a1', fontSize: 9 }} /><Tooltip /><Bar dataKey="value" fill="#78c89c" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></article>
          <article className="panel chart-card"><div className="panel-header"><div><h2>Motocicleta</h2><p>Gastos por categoria</p></div></div><div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><BarChart data={garageCosts}><XAxis dataKey="name" tick={{ fill: '#9293a1', fontSize: 9 }} /><YAxis tick={{ fill: '#9293a1', fontSize: 9 }} /><Tooltip /><Bar dataKey="value" fill="#e5a872" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div></article>
        </div>
      )}
    </div>
  )
}

function SettingsPage() {
  const [message, setMessage] = useState('')

  async function exportJson() {
    const stores = ['books', 'animes', 'mangas', 'vehicles', 'maintenance', 'parts', 'fuel', 'expenses', 'courses', 'studySessions', 'knowledgePages', 'quickNotes', 'tasks', 'goals', 'calendarEvents'] as const
    const backup: Record<string, unknown[]> = {}
    for (const store of stores) backup[store] = await getAll(store)
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `nexus-backup-${new Date().toISOString().slice(0, 10)}.json`
    anchor.click()
    URL.revokeObjectURL(url)
    setMessage('Backup JSON exportado.')
  }

  async function exportCsv() {
    const stores = ['books', 'animes', 'mangas', 'vehicles', 'maintenance', 'parts', 'fuel', 'expenses', 'courses', 'knowledgePages', 'quickNotes', 'tasks', 'goals', 'calendarEvents'] as const
    let csv = ''
    for (const store of stores) {
      const rows = await getAll<Record<string, unknown>>(store)
      if (rows.length === 0) continue
      const keys = Object.keys(rows[0])
      csv += `\n[${store}]\n${keys.join(',')}\n${rows.map((row) => keys.map((key) => `"${String(row[key] ?? '').replaceAll('"', '""')}"`).join(',')).join('\n')}\n`
    }
    const blob = new Blob([csv || 'Nenhum registro cadastrado.\n'], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `nexus-registros-${new Date().toISOString().slice(0, 10)}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
    setMessage('CSV exportado.')
  }

  return (
    <div className="page">
      <div className="page-heading"><div><p className="eyebrow">SISTEMA</p><h1>Configurações</h1></div></div>
      <div className="settings-grid">
        <article className="panel settings-card"><div className="settings-icon"><Settings size={20} /></div><h2>Perfil e preferências</h2><p>Identidade visual, tema e preferências serão sincronizadas quando a autenticação estiver configurada.</p><div className="settings-option"><span>Tema atual</span><strong>{document.documentElement.dataset.theme === 'light' ? 'Claro' : 'Escuro'}</strong></div></article>
        <article className="panel settings-card"><div className="settings-icon"><Library size={20} /></div><h2>Exportação de dados</h2><p>Baixe um backup estruturado ou os registros em formato tabular.</p><div className="settings-actions"><button className="secondary-button" onClick={exportJson}>Exportar JSON</button><button className="secondary-button" onClick={exportCsv}>Exportar CSV</button></div></article>
      </div>
      {message && <div className="toast">{message}<button onClick={() => setMessage('')}><X size={14} /></button></div>}
    </div>
  )
}

function App() {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [theme, setTheme] = useState<Theme>(() => localStorage.getItem('nexus-theme') === 'light' ? 'light' : 'dark')
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState<Array<{ label: string; path: string; category: string }>>([])
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('nexus-theme', theme)
  }, [theme])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    if (!searchOpen) return
    const query = searchQuery.trim().toLowerCase()
    Promise.all([
      getAll<Book>('books'), getAll<Anime>('animes'), getAll<Manga>('mangas'), getAll<Course>('courses'),
      getAll<Task>('tasks'), getAll<Part>('parts'), getAll<Maintenance>('maintenance'), getAll<QuickNote>('quickNotes'),
    ]).then(([books, animes, mangas, courses, tasks, parts, maintenance, notes]) => {
      const records: Array<{ label: string; path: string; category: string }> = []
      books.forEach((book) => records.push({ label: book.title, path: '/books', category: 'Livro' }))
      animes.forEach((anime) => records.push({ label: anime.name, path: '/animes', category: 'Anime' }))
      mangas.forEach((manga) => records.push({ label: manga.name, path: '/mangas', category: 'Mangá' }))
      courses.forEach((course) => records.push({ label: course.name, path: '/studies', category: 'Curso' }))
      tasks.forEach((task) => records.push({ label: task.title, path: '/tasks', category: 'Tarefa' }))
      parts.forEach((part) => records.push({ label: part.name, path: '/garage', category: 'Peça' }))
      maintenance.forEach((item) => records.push({ label: item.type, path: '/garage', category: 'Manutenção' }))
      notes.forEach((note) => records.push({ label: note.title, path: '/knowledge', category: 'Nota' }))
      setSearchResults(query ? records.filter((record) => record.label.toLowerCase().includes(query)).slice(0, 12) : records.slice(0, 12))
    })
  }, [searchOpen, searchQuery])

  function navigateSearch(path: string) {
    navigate(path)
    setSearchOpen(false)
  }

  return (
    <div className="app-shell">
      <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="main-shell">
        <Topbar theme={theme} toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} openSearch={() => setSearchOpen(true)} openMenu={() => setMobileOpen(true)} />
        <main>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/books" element={<Books />} />
            <Route path="/animes" element={<Animes />} />
            <Route path="/mangas" element={<Mangas />} />
            <Route path="/garage" element={<Garage />} />
            <Route path="/studies" element={<Studies />} />
            <Route path="/knowledge" element={<Knowledge />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/tasks" element={<TasksPage />} />
            <Route path="/goals" element={<GoalsPage />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Routes>
        </main>
      </div>
      {searchOpen && (
        <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && setSearchOpen(false)}>
          <div className="command-palette">
            <div className="command-input"><Search size={19} /><input autoFocus value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} placeholder="Buscar..." /></div>
            <div className="command-results">
              {searchResults.length === 0 ? <div className="command-empty">Nenhum resultado encontrado.</div> : searchResults.map((result) => (
                <button key={`${result.category}-${result.label}-${result.path}`} onClick={() => navigateSearch(result.path)}>
                  <span><small>{result.category}</small>{result.label}</span><ChevronRight size={15} />
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
