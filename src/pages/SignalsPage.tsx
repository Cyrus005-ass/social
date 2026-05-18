import { useDeferredValue, useState } from 'react'
import { motion } from 'framer-motion'
import { Flame, MessageSquareText, Search, Sparkles, TrendingUp } from 'lucide-react'
import { signalBoard, watchNotes, type Temperature } from '../data/consoleData'
import { requestAssistantChat } from '../lib/api'
import { rise, stagger } from '../lib/motion'

const filters = ['All', 'Hot', 'Warm', 'Watch'] as const

type FilterValue = (typeof filters)[number]

function matchesFilter(value: FilterValue, temperature: Temperature) {
  return value === 'All' ? true : value === temperature
}

export function SignalsPage() {
  const [query, setQuery] = useState('')
  const [activeFilter, setActiveFilter] = useState<FilterValue>('All')
  const [copilotNote, setCopilotNote] = useState('')
  const [copilotError, setCopilotError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)
  const deferredQuery = useDeferredValue(query.trim().toLowerCase())

  const visibleSignals = signalBoard.filter((signal) => {
    const haystack = [
      signal.title,
      signal.category,
      signal.summary,
      signal.hook,
      signal.response,
      signal.source,
      ...signal.channels,
    ]
      .join(' ')
      .toLowerCase()

    return matchesFilter(activeFilter, signal.temperature) &&
      (deferredQuery.length === 0 || haystack.includes(deferredQuery))
  })

  const hotCount = signalBoard.filter((signal) => signal.temperature === 'Hot').length
  const visibleCategories = new Set(visibleSignals.map((signal) => signal.category)).size

  async function generateCopilotNote() {
    setIsGenerating(true)
    setCopilotError('')

    try {
      const response = await requestAssistantChat({
        system: [
          'Tu es un strategist social media senior pour Agents Social.',
          'Tu lis un lot de signaux et tu proposes une synthese tres actionnable en francais.',
          'Structure la reponse avec 3 blocs courts: Ce qui monte, Ce qu il faut changer, Prochaine action.',
          'Sois precis, dense et concret.',
        ].join(' '),
        message: JSON.stringify({
          filter: activeFilter,
          query: deferredQuery || null,
          signals: visibleSignals.slice(0, 6),
        }),
      })

      setCopilotNote(response.reply)
    } catch (error) {
      setCopilotError(error instanceof Error ? error.message : 'ai_unavailable')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className={'page-stack'}>
      <motion.section
        className={'analysis-grid'}
        initial={'hidden'}
        animate={'show'}
        variants={stagger}
      >
        <motion.div className={'tool-panel tool-panel-main'} variants={rise}>
          <div className={'panel-heading'}>
            <div>
              <p className={'eyebrow'}>Lecture du terrain</p>
              <h2>Du signal brut a la prochaine decision editoriale.</h2>
            </div>
            <span className={'status-chip'}>
              <TrendingUp size={16} />
              {visibleSignals.length} pistes visibles
            </span>
          </div>

          <div className={'search-row'}>
            <label className={'search-field'}>
              <Search size={18} />
              <input
                type={'search'}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={'Chercher un hook, une objection ou un canal'}
              />
            </label>
          </div>

          <div className={'filter-toolbar'} role={'group'} aria-label={'Filtrer les signaux'}>
            {filters.map((filter) => (
              <button
                key={filter}
                type={'button'}
                className={'filter-pill'}
                aria-pressed={activeFilter === filter}
                data-active={activeFilter === filter ? 'true' : 'false'}
                onClick={() => setActiveFilter(filter)}
              >
                {filter === 'All' ? 'Tous' : filter}
              </button>
            ))}
          </div>

          <div className={'metric-strip'}>
            <div className={'metric-card'}>
              <Flame size={18} />
              <strong>{hotCount}</strong>
              <span>signaux chauds a traiter</span>
            </div>
            <div className={'metric-card'}>
              <Sparkles size={18} />
              <strong>{visibleCategories}</strong>
              <span>angles actifs dans la vue</span>
            </div>
            <div className={'metric-card'}>
              <MessageSquareText size={18} />
              <strong>{watchNotes.length}</strong>
              <span>actions de veille deja distribuees</span>
            </div>
          </div>

          <div className={'signal-list'}>
            {visibleSignals.length === 0 ? (
              <div className={'empty-card'}>
                <strong>Aucun signal ne correspond au filtre actuel.</strong>
                <p>Essaie un autre canal, une autre objection ou retire le filtre chaud.</p>
              </div>
            ) : (
              visibleSignals.map((signal) => (
                <article key={signal.id} className={'signal-card'} data-temp={signal.temperature}>
                  <div className={'signal-top'}>
                    <div>
                      <span className={'signal-badge'}>{signal.temperature}</span>
                      <p className={'signal-category'}>{signal.category}</p>
                    </div>
                    <span className={'signal-momentum'}>{signal.momentum}</span>
                  </div>

                  <div className={'signal-copy'}>
                    <h3>{signal.title}</h3>
                    <p>{signal.summary}</p>
                  </div>

                  <div className={'channel-row'}>
                    {signal.channels.map((channel) => (
                      <span key={`${signal.id}-${channel}`}>{channel}</span>
                    ))}
                  </div>

                  <div className={'signal-grid'}>
                    <div>
                      <span>Hook</span>
                      <p>{signal.hook}</p>
                    </div>
                    <div>
                      <span>Reponse</span>
                      <p>{signal.response}</p>
                    </div>
                    <div>
                      <span>Source</span>
                      <p>{signal.source}</p>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>
        </motion.div>

        <motion.aside className={'tool-panel'} variants={rise}>
          <div className={'panel-heading'}>
            <div>
              <p className={'eyebrow'}>Watchlist</p>
              <h2>Ce que l equipe doit bouger ensuite.</h2>
            </div>
            <button
              type={'button'}
              className={'text-link'}
              onClick={generateCopilotNote}
              disabled={isGenerating}
            >
              {isGenerating ? 'Analyse Afri...' : 'Synthese Afri'}
            </button>
          </div>

          <div className={'watch-stack'}>
            {watchNotes.map((note) => (
              <article key={note.title} className={'watch-note'}>
                <div className={'watch-top'}>
                  <strong>{note.title}</strong>
                  <span>{note.eta}</span>
                </div>
                <p>{note.detail}</p>
                <small>{note.owner}</small>
              </article>
            ))}
          </div>

          <div className={'insight-stack'}>
            <div className={'insight-card'}>
              <strong>Lecture rapide</strong>
              <p>Les objections prix et preuve doivent nourrir le prochain sprint avant le pur branding.</p>
            </div>
            <div className={'insight-card'}>
              <strong>Decision recommande</strong>
              <p>Prioriser un bloc FAQ video + un carrousel de comparaison plutot qu un nouveau manifesto.</p>
            </div>
            <div className={'insight-card insight-card-accent'}>
              <strong>Copilot Lewis / Afri</strong>
              {copilotNote ? (
                <p>{copilotNote}</p>
              ) : copilotError ? (
                <p>{copilotError}</p>
              ) : (
                <p>Lance une synthese pour obtenir une lecture IA des signaux visibles dans cette vue.</p>
              )}
            </div>
          </div>
        </motion.aside>
      </motion.section>
    </div>
  )
}
