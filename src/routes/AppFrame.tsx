import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, Bot, CreditCard, House, NotebookPen, Radar } from 'lucide-react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { consoleLanes } from '../data/consoleData'
import { fetchApiHealth, type ApiHealthResponse } from '../lib/api'
import { iconMap } from '../lib/iconMap'
import { rise, smooth, stagger } from '../lib/motion'

const navItems = [
  {
    to: '/',
    label: 'Cockpit',
    note: 'Vue d ensemble, rythme et execution.',
    icon: House,
  },
  {
    to: '/payments',
    label: 'Payment Lab',
    note: 'Tester FedaPay sandbox et verifier les retours.',
    icon: CreditCard,
  },
  {
    to: '/signals',
    label: 'Signal Room',
    note: 'Recherche, tri et priorisation des signaux.',
    icon: Radar,
  },
  {
    to: '/studio',
    label: 'Sprint Builder',
    note: 'Composer un sprint et ses livrables.',
    icon: NotebookPen,
  },
] as const

const pageMeta = {
  '/': {
    eyebrow: 'Vue d ensemble',
    title: 'Cockpit editorial',
    summary: 'Une vue nerveuse sur les agents, les sprints et les arbitrages du jour.',
  },
  '/signals': {
    eyebrow: 'Signal Room',
    title: 'Recherche et tri des signaux',
    summary: 'Filtrer les tendances, les objections et les pistes d action sans perdre le contexte.',
  },
  '/payments': {
    eyebrow: 'Payment Lab',
    title: 'Tester le tunnel FedaPay',
    summary: 'Creer une transaction sandbox, ouvrir le checkout et verifier le retour sans sortir du cockpit.',
  },
  '/payments/return': {
    eyebrow: 'Retour paiement',
    title: 'Verifier le statut de transaction',
    summary: 'Lire le retour FedaPay, confirmer le sandbox et repartir sur un nouveau test si besoin.',
  },
  '/studio': {
    eyebrow: 'Sprint Builder',
    title: 'Composer la prochaine campagne',
    summary: 'Assembler un sprint clair, des livrables et une route d approbation actionnable.',
  },
} as const

function getPageMeta(pathname: string) {
  return pageMeta[pathname as keyof typeof pageMeta] ?? pageMeta['/']
}

export function AppFrame() {
  const location = useLocation()
  const meta = getPageMeta(location.pathname)
  const [apiState, setApiState] = useState<{
    status: 'idle' | 'ok' | 'error'
    data: ApiHealthResponse | null
    error: string | null
  }>({
    status: 'idle',
    data: null,
    error: null,
  })

  useEffect(() => {
    let cancelled = false

    fetchApiHealth()
      .then((data) => {
        if (cancelled) {
          return
        }

        setApiState({ status: 'ok', data, error: null })
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return
        }

        setApiState({
          status: 'error',
          data: null,
          error: error instanceof Error ? error.message : 'api_unreachable',
        })
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div className={'workspace-shell'}>
      <motion.aside
        className={'sidebar-panel'}
        initial={{ opacity: 0, x: -18 }}
        animate={{ opacity: 1, x: 0, transition: { duration: 0.48, ease: smooth } }}
      >
        <Link className={'brand-block'} to={'/'}>
          <span className={'brand-badge'}>
            <Bot size={18} />
          </span>
          <div>
            <p className={'brand-title'}>Agents Social</p>
            <p className={'brand-caption'}>Command center editorial</p>
          </div>
        </Link>

        <motion.nav className={'nav-stack'} initial={'hidden'} animate={'show'} variants={stagger}>
          {navItems.map((item) => {
            const Icon = item.icon

            return (
              <motion.div key={item.to} variants={rise}>
                <NavLink
                  to={item.to}
                  end={item.to === '/'}
                  className={({ isActive }) =>
                    isActive ? 'nav-card nav-card-active' : 'nav-card'
                  }
                >
                  <div className={'nav-icon'}>
                    <Icon size={18} />
                  </div>
                  <div className={'nav-copy'}>
                    <strong>{item.label}</strong>
                    <span>{item.note}</span>
                  </div>
                </NavLink>
              </motion.div>
            )
          })}
        </motion.nav>

        <div className={'sidebar-block'}>
          <p className={'sidebar-label'}>Connexion IA</p>
          <div className={'api-card'} data-state={apiState.status}>
            <strong>
              {apiState.status === 'ok' && apiState.data?.configured
                ? 'Afri connecte'
                : apiState.status === 'ok'
                  ? 'Afri a configurer'
                  : 'Afri hors ligne'}
            </strong>
            <p>
              {apiState.status === 'ok'
                ? `${apiState.data?.model} via ${apiState.data?.baseUrl}`
                : apiState.error ||
                  'Active l API locale ou configure les fonctions Vercel pour Lewis Build Africa.'}
            </p>
          </div>

          <p className={'sidebar-label'}>Etat du systeme</p>
          <div className={'sidebar-lanes'}>
            {consoleLanes.map((lane) => {
              const Icon = iconMap[lane.icon]

              return (
                <div key={lane.title} className={'sidebar-lane'}>
                  <div className={'sidebar-lane-top'}>
                    <div className={'sidebar-lane-icon'}>
                      <Icon size={16} />
                    </div>
                    <span>{lane.metric}</span>
                  </div>
                  <strong>{lane.title}</strong>
                  <p>{lane.detail}</p>
                </div>
              )
            })}
          </div>
        </div>
      </motion.aside>

      <div className={'content-shell'}>
        <motion.header
          className={'topbar'}
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.42, ease: smooth } }}
        >
          <div className={'topbar-copy'}>
            <p className={'eyebrow'}>{meta.eyebrow}</p>
            <h1 className={'page-title'}>{meta.title}</h1>
            <p className={'page-summary'}>{meta.summary}</p>
          </div>

          <div className={'topbar-actions'}>
            <Link className={'text-link'} to={'/signals'}>
              Ouvrir les signaux
            </Link>
            <Link className={'primary-action'} to={'/payments'}>
              Tester le paiement
              <ArrowRight size={16} />
            </Link>
          </div>
        </motion.header>

        <Outlet />
      </div>
    </div>
  )
}
