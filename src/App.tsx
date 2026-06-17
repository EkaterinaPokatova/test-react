import { useEffect, useState, useRef } from 'react'
import './App.css'

// Типы данных
interface Employee {
  id: number
  fullname: string
  department: string
  position: string
  salary: number
  status: string
  city: string
  experience: number
  email: string
  phone: string
}

type SortField = 'fullname' | 'salary' | 'experience'
type SortDir = 'asc' | 'desc'

// Константы
const API_URL = 'https://8b605fd11f8b371f.mokky.dev/employees'

const DEPT_COLORS: Record<string, string> = {
  'IT': '#6366F1',
  'HR': '#EC4899',
  'Финансы': '#10B981',
  'Маркетинг': '#F59E0B',
}

const STATUS_CLASS: Record<string, string> = {
  'Активный': 'badge--active',
  'В отпуске': 'badge--vacation',
  'Уволен': 'badge--fired',

}

const SORT_OPTIONS: { label: string; field: SortField }[] = [
  { label: 'По фамилии', field: 'fullname' },
  { label: 'По зарплате', field: 'salary' },
  { label: 'По стажу', field: 'experience' },
]

// Вспомогательные функции
function getInitials(name: string) {
  return name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
}

function pluralYears(n: number): string {
  if (n % 100 >= 11 && n % 100 <= 14) return 'лет'
  const r = n % 10
  if (r === 1) return 'год'
  if (r >= 2 && r <= 4) return 'года'
  return 'лет'
}

// Компонент выпадающего фильтра
function DropdownFilter({
  label,
  options,
  value,
  onChange,
  icon
}: {
  label: string
  options: string[]
  value: string
  onChange: (val: string) => void
  icon?: string
}) {
  const [isOpen, setIsOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const timeoutRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [])

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setIsOpen(true)
  }

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => setIsOpen(false), 150)
  }

  return (
    <div
      className="dropdown-filter"
      ref={ref}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        className="dropdown-filter__trigger"
        onClick={() => setIsOpen(!isOpen)}
      >
        {icon && <span className="dropdown-filter__icon">{icon}</span>}
        <span className="dropdown-filter__label">{label}:</span>
        <strong>{value}</strong>
        <span className={`dropdown-filter__arrow ${isOpen ? 'dropdown-filter__arrow--open' : ''}`}>▾</span>
      </button>

      {isOpen && (
        <div
          className="dropdown-filter__menu"
          onMouseEnter={() => {
            if (timeoutRef.current) {
              clearTimeout(timeoutRef.current)
              timeoutRef.current = null
            }
          }}
          onMouseLeave={handleMouseLeave}
        >
          {options.map(opt => (
            <label key={opt} className="dropdown-filter__item">
              <input
                type="radio"
                name={label}
                value={opt}
                checked={value === opt}
                onChange={() => {
                  onChange(opt)
                  setIsOpen(false)
                }}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
      )}
    </div>
  )
}

// Компонент модального окна
function Modal({ emp, onClose }: { emp: Employee; onClose: () => void }) {
  const color = DEPT_COLORS[emp.department] ?? '#6B7280'
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <button className="modal__close" onClick={onClose} aria-label="Закрыть">✕</button>

        <div className="modal__top" style={{ background: `linear-gradient(135deg, ${color}20, ${color}06)` }}>
          <div className="modal__avatar" style={{ background: color }}>
            {getInitials(emp.fullname)}
          </div>
          <div>
            <h2 className="modal__name">{emp.fullname}</h2>
            <p className="modal__position">{emp.position}</p>
            <span className={`badge ${STATUS_CLASS[emp.status] ?? ''}`}>{emp.status}</span>
          </div>
        </div>

        <div className="modal__body">
          <div className="modal__grid">
            <div className="modal__field">
              <span className="modal__field-label">Отдел</span>
              <span className="modal__field-value" style={{ color }}>{emp.department}</span>
            </div>
            <div className="modal__field">
              <span className="modal__field-label">Город</span>
              <span className="modal__field-value">{emp.city}</span>
            </div>
            <div className="modal__field">
              <span className="modal__field-label">Стаж</span>
              <span className="modal__field-value">{emp.experience} {pluralYears(emp.experience)}</span>
            </div>
            <div className="modal__field">
              <span className="modal__field-label">Зарплата</span>
              <span className="modal__field-value modal__salary">
                {emp.salary.toLocaleString('ru-RU')} ₽
              </span>
            </div>
            <div className="modal__field">
              <span className="modal__field-label">Email</span>
              <span className="modal__field-value email">{emp.email}</span>
            </div>
            <div className="modal__field">
              <span className="modal__field-label">Телефон</span>
              <span className="modal__field-value phone">{emp.phone}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Компонент карточки сотрудника
function EmployeeCard({ emp, onClick }: { emp: Employee; onClick: () => void }) {
  const color = DEPT_COLORS[emp.department] ?? '#6B7280'
  return (
    <div className="card" onClick={onClick} style={{ '--dept-color': color } as React.CSSProperties}>
      <div className="card__top">
        <div className="card__avatar" style={{ background: color }}>
          {getInitials(emp.fullname)}
        </div>
        <span className={`badge ${STATUS_CLASS[emp.status] ?? ''}`}>{emp.status}</span>
      </div>
      <div className="card__body">
        <h3 className="card__name">{emp.fullname}</h3>
        <p className="card__position">{emp.position}</p>
        <p className="card__dept" style={{ color }}>{emp.department}</p>
      </div>
      <div className="card__footer">
        <span className="card__salary">{emp.salary.toLocaleString('ru-RU')} ₽</span>
      </div>
    </div>
  )
}

// Главный компонент приложения
export default function App() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selected, setSelected] = useState<Employee | null>(null)

  const [search, setSearch] = useState('')
  const [department, setDepartment] = useState('Все')
  const [status, setStatus] = useState('Все')
  const [sortField, setSortField] = useState<SortField>('fullname')
  const [sortDir, setSortDir] = useState<SortDir>('asc')
  const [currentPage, setCurrentPage] = useState(1)

  const ITEMS_PER_PAGE = 20

  // Загрузка данных из API
  useEffect(() => {
    fetch(API_URL)
      .then(res => { if (!res.ok) throw new Error(); return res.json() })
      .then(data => { setEmployees(data); setLoading(false) })
      .catch(() => { setError('Не удалось загрузить данные.'); setLoading(false) })
  }, [])

  // Сброс страницы при изменении фильтров
  useEffect(() => { setCurrentPage(1) }, [search, department, status])

  // Закрытие модального окна по клавише Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setSelected(null) }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])

  // Списки для фильтров, собранные из данных
  const allDepartments = ['Все', ...Array.from(new Set(employees.map(e => e.department))).sort()]
  const allStatuses = ['Все', ...Array.from(new Set(employees.map(e => e.status)))]

  // Фильтрация и сортировка
  const filtered = employees
    .filter(e => {
      const matchSearch = e.fullname.toLowerCase().includes(search.toLowerCase())
      const matchDept = department === 'Все' || e.department === department
      const matchStatus = status === 'Все' || e.status === status
      return matchSearch && matchDept && matchStatus
    })
    .sort((a, b) => {
      const av = sortField === 'fullname' ? a.fullname : a[sortField]
      const bv = sortField === 'fullname' ? b.fullname : b[sortField]
      if (typeof av === 'string' && typeof bv === 'string')
        return sortDir === 'asc' ? av.localeCompare(bv, 'ru') : bv.localeCompare(av, 'ru')
      return sortDir === 'asc' ? (av as number) - (bv as number) : (bv as number) - (av as number)
    })

  // Пагинация
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE)
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE)

  function toggleSort(field: SortField) {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortField(field); setSortDir('asc') }
  }

  const hasActiveFilters = department !== 'Все' || status !== 'Все' || search !== ''

  return (
    <div className="page">
      <header className="header">
        <div className="header__inner">
          <div>
            <p className="header__eyebrow">Управление персоналом</p>
            <h1 className="header__title">Сотрудники</h1>
          </div>
          <div className="header__stat">
            <span className="stat-num">{filtered.length}</span>
            <span className="stat-label">из {employees.length} сотрудников</span>
          </div>
        </div>
      </header>

      <main className="main">
        {/* Строка поиска */}
        <div className="search-wrap">
          <span className="search-icon">🔍</span>
          <input
            className="search-input"
            type="text"
            placeholder="Поиск по имени или фамилии"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search && (
            <button className="search-clear" onClick={() => setSearch('')}>✕</button>
          )}
        </div>

        {/* Фильтры и сортировка */}
        <div className="controls">
          <div className="filter-group">
            <span className="filter-label">Фильтры</span>
            <div className="filter-controls">
              <div className="dropdown-filters">
                <DropdownFilter
                  label="Отдел"
                  options={allDepartments}
                  value={department}
                  onChange={setDepartment}
                  icon="🏢"
                />
                <DropdownFilter
                  label="Статус"
                  options={allStatuses}
                  value={status}
                  onChange={setStatus}
                  icon="⚡"
                />
              </div>

              {/* Кнопка сброса фильтров. Появляется только когда что-то выбрано */}
              {hasActiveFilters && (
                <button
                  className="reset-filters-btn"
                  onClick={() => { setDepartment('Все'); setStatus('Все'); setSearch('') }}
                >
                  <span className="reset-icon">↺</span>
                  Сбросить
                </button>
              )}
            </div>
          </div>

          <div className="filter-group filter-group--sort">
            <span className="filter-label">Сортировка</span>
            <div className="chips">
              {SORT_OPTIONS.map(opt => (
                <button
                  key={opt.field}
                  className={`chip ${sortField === opt.field ? 'chip--active' : ''}`}
                  onClick={() => toggleSort(opt.field)}
                >
                  {opt.label}
                  {sortField === opt.field && (
                    <span className="sort-arrow">{sortDir === 'asc' ? ' ↑' : ' ↓'}</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Состояние загрузки */}
        {loading && (
          <div className="state-block">
            <div className="spinner" />
            <p>Загрузка…</p>
          </div>
        )}

        {/* Состояние ошибки */}
        {error && <div className="state-block state-block--error"><p>{error}</p></div>}

        {/* Сетка карточек */}
        {!loading && !error && (
          <>
            {filtered.length === 0 ? (
              <div className="state-block">
                <p className="empty-title">Никого не найдено</p>
                <p className="empty-sub">Попробуйте изменить фильтры или поисковый запрос</p>
              </div>
            ) : (
              <div className="grid">
                {paginated.map(emp => (
                  <EmployeeCard key={emp.id} emp={emp} onClick={() => setSelected(emp)} />
                ))}
              </div>
            )}

            {/* Пагинация только если страниц больше одной */}
            {totalPages > 1 && (
              <div className="pagination">
                <button
                  disabled={currentPage === 1}
                  onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                >
                  ← Назад
                </button>
                <span className="pagination__info">Страница {currentPage} из {totalPages}</span>
                <button
                  disabled={currentPage === totalPages}
                  onClick={() => { setCurrentPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                >
                  Вперёд →
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {/* Модальное окно с деталями сотрудника */}
      {selected && <Modal emp={selected} onClose={() => setSelected(null)} />}
    </div>
  )
}
