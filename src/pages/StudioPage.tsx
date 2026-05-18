import { startTransition, useState } from 'react'
import { motion } from 'framer-motion'
import { ArrowRight, BadgeCheck, CalendarClock, Layers3, Sparkles } from 'lucide-react'
import { channelLibrary, reviewModes, sprintBlueprints } from '../data/consoleData'
import { requestAssistantChat } from '../lib/api'
import { rise, stagger } from '../lib/motion'

export function StudioPage() {
  const [blueprintId, setBlueprintId] = useState(sprintBlueprints[0].id)
  const [campaignName, setCampaignName] = useState('Sprint Q2 - lancement voix de marque')
  const [reviewMode, setReviewMode] = useState<(typeof reviewModes)[number]>(reviewModes[0])
  const [leadChannel, setLeadChannel] = useState(sprintBlueprints[0].leadChannel)
  const [briefFocus, setBriefFocus] = useState(
    'Preuve avant promesse. Une objection majeure traitee. Un seul CTA sur tout le sprint.',
  )
  const [aiDraft, setAiDraft] = useState('')
  const [draftError, setDraftError] = useState('')
  const [isGenerating, setIsGenerating] = useState(false)

  const activeBlueprint =
    sprintBlueprints.find((blueprint) => blueprint.id === blueprintId) ?? sprintBlueprints[0]

  async function generateAiDraft() {
    setIsGenerating(true)
    setDraftError('')

    try {
      const response = await requestAssistantChat({
        system: [
          'Tu es un planner social media senior pour Agents Social.',
          'Tu rediges un brief de campagne tres actionnable en francais.',
          'Structure la reponse avec les sections: Angle, Hook principal, Sequence de contenus, Validations, Risques.',
          'Reste concret, court et operationnel.',
        ].join(' '),
        message: JSON.stringify({
          campaignName,
          reviewMode,
          leadChannel,
          briefFocus,
          blueprint: activeBlueprint,
        }),
      })

      setAiDraft(response.reply)
    } catch (error) {
      setDraftError(error instanceof Error ? error.message : 'ai_unavailable')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className={'page-stack'}>
      <motion.section
        className={'studio-grid'}
        initial={'hidden'}
        animate={'show'}
        variants={stagger}
      >
        <motion.div className={'tool-panel'} variants={rise}>
          <div className={'panel-heading'}>
            <div>
              <p className={'eyebrow'}>Blueprints</p>
              <h2>Choisir l architecture du sprint.</h2>
            </div>
            <span className={'status-chip'}>
              <Layers3 size={16} />
              {sprintBlueprints.length} canevas prets
            </span>
          </div>

          <div className={'blueprint-stack'}>
            {sprintBlueprints.map((blueprint) => (
              <button
                key={blueprint.id}
                type={'button'}
                className={'blueprint-card'}
                aria-pressed={blueprintId === blueprint.id}
                data-active={blueprintId === blueprint.id ? 'true' : 'false'}
                onClick={() => {
                  startTransition(() => {
                    setBlueprintId(blueprint.id)
                    setLeadChannel(blueprint.leadChannel)
                  })
                }}
              >
                <div className={'blueprint-top'}>
                  <strong>{blueprint.name}</strong>
                  <span>{blueprint.leadChannel}</span>
                </div>
                <p>{blueprint.summary}</p>
                <small>{blueprint.cadence}</small>
              </button>
            ))}
          </div>

          <div className={'channel-library'}>
            <p className={'sidebar-label'}>Disponibilite des canaux</p>
            {channelLibrary.map((channel) => (
              <div
                key={channel.name}
                className={'channel-lane'}
                data-active={leadChannel === channel.name ? 'true' : 'false'}
              >
                <div className={'channel-lane-top'}>
                  <strong>{channel.name}</strong>
                  <span>{channel.readiness}</span>
                </div>
                <p>{channel.note}</p>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div className={'tool-panel tool-panel-main'} variants={rise}>
          <div className={'panel-heading'}>
            <div>
              <p className={'eyebrow'}>Draft en cours</p>
              <h2>Un brief lisible pour le studio et la validation.</h2>
            </div>
            <div className={'panel-actions'}>
              <span className={'status-chip'}>
                <CalendarClock size={16} />
                {activeBlueprint.deliverables.length} livrables
              </span>
              <button
                type={'button'}
                className={'text-link'}
                onClick={generateAiDraft}
                disabled={isGenerating}
              >
                {isGenerating ? 'Generation Afri...' : 'Generer le brief Afri'}
              </button>
            </div>
          </div>

          <div className={'form-grid'}>
            <label className={'field'}>
              <span>Nom du sprint</span>
              <input
                value={campaignName}
                onChange={(event) => setCampaignName(event.target.value)}
                placeholder={'Nommer le sprint'}
              />
            </label>

            <label className={'field'}>
              <span>Mode de review</span>
              <select
                value={reviewMode}
                onChange={(event) =>
                  setReviewMode(event.target.value as (typeof reviewModes)[number])
                }
              >
                {reviewModes.map((mode) => (
                  <option key={mode} value={mode}>
                    {mode}
                  </option>
                ))}
              </select>
            </label>

            <label className={'field'}>
              <span>Canal lead</span>
              <select value={leadChannel} onChange={(event) => setLeadChannel(event.target.value)}>
                {channelLibrary.map((channel) => (
                  <option key={channel.name} value={channel.name}>
                    {channel.name}
                  </option>
                ))}
              </select>
            </label>

            <label className={'field field-wide'}>
              <span>Angle de brief</span>
              <textarea
                rows={4}
                value={briefFocus}
                onChange={(event) => setBriefFocus(event.target.value)}
              />
            </label>
          </div>

          <div className={'summary-grid'}>
            <article className={'summary-card'}>
              <span>Objectif</span>
              <strong>{activeBlueprint.objective}</strong>
              <p>{activeBlueprint.summary}</p>
            </article>
            <article className={'summary-card'}>
              <span>Cadence</span>
              <strong>{activeBlueprint.cadence}</strong>
              <p>Le canal lead reste {leadChannel} avec un mode de review {reviewMode}.</p>
            </article>
          </div>

          <div className={'detail-grid'}>
            <article className={'detail-card'}>
              <div className={'detail-head'}>
                <Sparkles size={18} />
                <strong>Livrables</strong>
              </div>
              <ul className={'mini-list'}>
                {activeBlueprint.deliverables.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>

            <article className={'detail-card'}>
              <div className={'detail-head'}>
                <BadgeCheck size={18} />
                <strong>Approvals</strong>
              </div>
              <ul className={'mini-list'}>
                {activeBlueprint.approvals.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>

            <article className={'detail-card'}>
              <div className={'detail-head'}>
                <ArrowRight size={18} />
                <strong>Cadence</strong>
              </div>
              <ul className={'mini-list'}>
                {activeBlueprint.beats.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </article>
          </div>

          <div className={'risk-panel'}>
            <div>
              <p className={'eyebrow'}>Points de vigilance</p>
              <h3>{campaignName}</h3>
            </div>
            <ul className={'mini-list'}>
              {activeBlueprint.risks.map((risk) => (
                <li key={risk}>{risk}</li>
              ))}
            </ul>
            <p className={'risk-note'}>
              Brief actif: {briefFocus}
            </p>
          </div>

          <div className={'detail-card ai-output-card'}>
            <div className={'detail-head'}>
              <Sparkles size={18} />
              <strong>Brief genere par Lewis / Afri</strong>
            </div>
            {aiDraft ? (
              <p className={'ai-output'}>{aiDraft}</p>
            ) : draftError ? (
              <p className={'ai-output'}>{draftError}</p>
            ) : (
              <p className={'ai-output'}>
                Declenche la generation pour transformer ce draft en brief redige et exploitable par le studio.
              </p>
            )}
          </div>
        </motion.div>
      </motion.section>
    </div>
  )
}
