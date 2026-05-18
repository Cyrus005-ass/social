import { startTransition, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, Bot, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  agentStacks,
  segments,
  topSignals,
  workflowSteps,
  type SegmentId,
} from '../data/consoleData'
import { iconMap } from '../lib/iconMap'
import { rise, smooth, stagger } from '../lib/motion'

export function OverviewPage() {
  const [activeSegmentId, setActiveSegmentId] = useState<SegmentId>(segments[0].id)

  const activeSegment =
    segments.find((segment) => segment.id === activeSegmentId) ?? segments[0]

  return (
    <div className={'page-stack'}>
      <motion.section
        className={'hero-grid'}
        initial={'hidden'}
        animate={'show'}
        variants={stagger}
      >
        <motion.div className={'hero-copy'} variants={rise}>
          <p className={'eyebrow'}>Orchestration social media</p>
          <h2 className={'hero-title'}>
            Des agents qui cadrent la strategie, la cadence et la reponse au bon moment.
          </h2>
          <p className={'hero-text'}>
            Le cockpit centralise la veille, le calendrier, la creation et la boucle
            communautaire dans une seule surface de pilotage.
          </p>

          <div className={'hero-actions'}>
            <Link className={'primary-action'} to={'/studio'}>
              Demarrer un sprint
              <ArrowRight size={16} />
            </Link>
            <Link className={'text-link'} to={'/signals'}>
              Explorer les signaux
            </Link>
            <div className={'inline-proof'}>
              <BadgeCheck size={16} />
              Le systeme est pret a recevoir du vrai contenu.
            </div>
          </div>

          <div className={'segment-switch'} role={'group'} aria-label={'Choix de scenario'}>
            {segments.map((segment) => (
              <button
                key={segment.id}
                type={'button'}
                className={'segment-pill'}
                aria-pressed={activeSegmentId === segment.id}
                data-active={activeSegmentId === segment.id ? 'true' : 'false'}
                onClick={() => {
                  startTransition(() => {
                    setActiveSegmentId(segment.id)
                  })
                }}
              >
                <span>{segment.label}</span>
                <small>{segment.cadence}</small>
              </button>
            ))}
          </div>

          <div className={'proof-strip'}>
            {topSignals.map((item) => (
              <div key={item.label} className={'proof-card'}>
                <strong>{item.value}</strong>
                <span>{item.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.aside className={'hero-panel'} variants={rise}>
          <div className={'panel-top'}>
            <div>
              <p className={'panel-label'}>Sprint actif</p>
              <h3>{activeSegment.label}</h3>
            </div>
            <span className={'status-chip'}>
              <Bot size={16} />
              Agents alignes
            </span>
          </div>

          <AnimatePresence mode={'wait'}>
            <motion.div
              key={activeSegment.id}
              className={'campaign-card'}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0, transition: { duration: 0.38, ease: smooth } }}
              exit={{ opacity: 0, y: -10, transition: { duration: 0.22, ease: smooth } }}
            >
              <div className={'campaign-copy'}>
                <p className={'campaign-kicker'}>{activeSegment.kicker}</p>
                <h3>{activeSegment.promise}</h3>
                <p>{activeSegment.cadence}</p>
              </div>

              <div className={'campaign-stats'}>
                <div>
                  <span>Cadence</span>
                  <strong>{activeSegment.cadence}</strong>
                </div>
                <div>
                  <span>Temps de retour</span>
                  <strong>{activeSegment.response}</strong>
                </div>
              </div>

              <div className={'channel-row'}>
                {activeSegment.channels.map((channel) => (
                  <span key={channel}>{channel}</span>
                ))}
              </div>

              <ul className={'queue-list'}>
                {activeSegment.queue.map((item) => (
                  <li key={`${activeSegment.id}-${item.slot}`}>
                    <span className={'queue-time'}>{item.slot}</span>
                    <div className={'queue-copy'}>
                      <strong>{item.title}</strong>
                      <span>{item.meta}</span>
                    </div>
                  </li>
                ))}
              </ul>

              <div className={'pulse-grid'}>
                {activeSegment.pulse.map((line) => (
                  <p key={line}>{line}</p>
                ))}
              </div>
            </motion.div>
          </AnimatePresence>
        </motion.aside>
      </motion.section>

      <motion.section
        className={'section-block'}
        initial={'hidden'}
        whileInView={'show'}
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
      >
        <motion.div className={'section-heading'} variants={rise}>
          <p className={'eyebrow'}>Noyau produit</p>
          <h2>Quatre agents, une seule cadence.</h2>
        </motion.div>

        <div className={'agent-grid'}>
          {agentStacks.map((agent) => {
            const Icon = iconMap[agent.icon]

            return (
              <motion.article
                key={agent.name}
                className={'agent-card'}
                data-tone={agent.tone}
                variants={rise}
              >
                <div className={'agent-top'}>
                  <div className={'agent-icon'}>
                    <Icon size={20} />
                  </div>
                </div>
                <div className={'agent-copy'}>
                  <h3>{agent.name}</h3>
                  <p>{agent.summary}</p>
                </div>
                <ul className={'agent-list'}>
                  {agent.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              </motion.article>
            )
          })}
        </div>
      </motion.section>

      <section className={'operations-grid'}>
        <motion.article
          className={'workflow-panel'}
          initial={'hidden'}
          whileInView={'show'}
          viewport={{ once: true, amount: 0.2 }}
          variants={stagger}
        >
          <motion.div className={'section-heading compact'} variants={rise}>
            <p className={'eyebrow'}>Pipeline</p>
            <h2>Le systeme garde le tempo sans noyer l equipe.</h2>
          </motion.div>

          <div className={'workflow-steps'}>
            {workflowSteps.map((step) => {
              const Icon = iconMap[step.icon]

              return (
                <motion.div key={step.index} className={'workflow-step'} variants={rise}>
                  <span className={'step-index'}>{step.index}</span>
                  <div className={'step-icon'}>
                    <Icon size={18} />
                  </div>
                  <div className={'step-copy'}>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </motion.div>
              )
            })}
          </div>
        </motion.article>

        <motion.article
          className={'board-panel'}
          initial={'hidden'}
          whileInView={'show'}
          viewport={{ once: true, amount: 0.2 }}
          variants={stagger}
        >
          <motion.div className={'section-heading compact'} variants={rise}>
            <p className={'eyebrow'}>Mur operatoire</p>
            <h2>Ce que les agents poussent aujourd hui.</h2>
          </motion.div>

          <div className={'board-columns'}>
            {activeSegment.board.map((item) => {
              const Icon = iconMap[item.icon]

              return (
                <motion.article key={item.title} className={'board-card'} variants={rise}>
                  <header>
                    <div className={'board-icon'}>
                      <Icon size={18} />
                    </div>
                    <span>Maintenant</span>
                  </header>
                  <h3>{item.title}</h3>
                  <p>{item.note}</p>
                </motion.article>
              )
            })}
          </div>

          <motion.div className={'mini-metrics'} variants={rise}>
            <div>
              <Play size={18} />
              <strong>Brief du jour</strong>
              <span>{activeSegment.queue[0].title}</span>
            </div>
            <div>
              <BadgeCheck size={18} />
              <strong>Signal cle</strong>
              <span>{activeSegment.pulse[0]}</span>
            </div>
            <div>
              <Bot size={18} />
              <strong>Etat d equipe</strong>
              <span>Validation fluide sans dette produit a resorber.</span>
            </div>
          </motion.div>
        </motion.article>
      </section>

      <motion.section
        className={'action-grid'}
        initial={'hidden'}
        whileInView={'show'}
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
      >
        <motion.article className={'action-card'} variants={rise}>
          <p className={'eyebrow'}>Signal Room</p>
          <h3>Passer du bruit a une liste de decisions.</h3>
          <p>
            Trie les tendances, les objections et les opportunites avant de lancer
            le prochain sprint.
          </p>
          <Link className={'text-link'} to={'/signals'}>
            Ouvrir le module
          </Link>
        </motion.article>

        <motion.article className={'action-card action-card-ink'} variants={rise}>
          <p className={'eyebrow'}>Sprint Builder</p>
          <h3>Monter une campagne claire sans repartir de zero.</h3>
          <p>
            Choisis un blueprint, cale la review et sors un brief d execution plus net.
          </p>
          <Link className={'primary-action'} to={'/studio'}>
            Composer le sprint
            <ArrowRight size={16} />
          </Link>
        </motion.article>
      </motion.section>
    </div>
  )
}
