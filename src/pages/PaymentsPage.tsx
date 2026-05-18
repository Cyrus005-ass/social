import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import {
  ArrowRight,
  BadgeCheck,
  CreditCard,
  ExternalLink,
  Receipt,
  ShieldCheck,
} from 'lucide-react'
import {
  createFedaPayCheckout,
  fetchFedaPayHealth,
  type FedaPayHealthResponse,
} from '../lib/api'
import { paymentEvidence, paymentTiers } from '../data/paymentData'
import { rise, stagger } from '../lib/motion'

const initialCustomer = {
  firstname: 'Lewis',
  lastname: 'Build',
  email: 'sandbox@buildafrica.test',
  phone: '22997000000',
}

export function PaymentsPage() {
  const [selectedTierId, setSelectedTierId] = useState(paymentTiers[1].id)
  const [customer, setCustomer] = useState(initialCustomer)
  const [health, setHealth] = useState<{
    status: 'idle' | 'ok' | 'error'
    data: FedaPayHealthResponse | null
    error: string | null
  }>({ status: 'idle', data: null, error: null })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [checkoutState, setCheckoutState] = useState<{
    status: 'idle' | 'ready' | 'error'
    message: string
    checkoutUrl: string | null
    reference: string | null
  }>({
    status: 'idle',
    message: 'Choisis une offre sandbox, renseigne un client test puis lance le checkout FedaPay.',
    checkoutUrl: null,
    reference: null,
  })

  const activeTier = useMemo(
    () => paymentTiers.find((tier) => tier.id === selectedTierId) ?? paymentTiers[0],
    [selectedTierId],
  )

  useEffect(() => {
    let cancelled = false

    fetchFedaPayHealth()
      .then((data) => {
        if (cancelled) {
          return
        }

        setHealth({ status: 'ok', data, error: null })
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return
        }

        setHealth({
          status: 'error',
          data: null,
          error: error instanceof Error ? error.message : 'fedapay_unreachable',
        })
      })

    return () => {
      cancelled = true
    }
  }, [])

  async function handleCheckout() {
    setIsSubmitting(true)
    setCheckoutState({
      status: 'idle',
      message: 'Creation de la transaction sandbox FedaPay en cours...',
      checkoutUrl: null,
      reference: null,
    })

    try {
      const response = await createFedaPayCheckout({
        amount: activeTier.amount,
        planLabel: activeTier.name,
        description: `Test sandbox Build Africa - ${activeTier.name}`,
        customer,
      })

      if (!response.checkoutUrl) {
        throw new Error('checkout_url_missing')
      }

      setCheckoutState({
        status: 'ready',
        message: 'Transaction creee. Tu peux ouvrir FedaPay sandbox dans un nouvel onglet.',
        checkoutUrl: response.checkoutUrl,
        reference: response.transaction?.reference || null,
      })
    } catch (error) {
      setCheckoutState({
        status: 'error',
        message: error instanceof Error ? error.message : 'fedapay_checkout_failed',
        checkoutUrl: null,
        reference: null,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className={'page-stack'}>
      <motion.section className={'payments-hero'} initial={'hidden'} animate={'show'} variants={stagger}>
        <motion.div className={'payments-copy'} variants={rise}>
          <p className={'eyebrow'}>FedaPay sandbox</p>
          <h2 className={'hero-title payment-title'}>
            Un vrai tunnel de paiement, pret pour Vercel et les tests sandbox.
          </h2>
          <p className={'hero-text'}>
            Cette page cree une transaction cote serveur, ouvre le checkout FedaPay heberge,
            puis te laisse verifier le statut au retour dans l interface.
          </p>

          <div className={'payment-evidence-grid'}>
            {paymentEvidence.map((item) => (
              <div key={item.label} className={'payment-evidence-card'}>
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </motion.div>

        <motion.aside className={'payment-status-panel'} variants={rise}>
          <div className={'panel-top'}>
            <div>
              <p className={'panel-label'}>Etat paiement</p>
              <h3>Connexion sandbox</h3>
            </div>
            <span className={'status-chip'}>
              <ShieldCheck size={16} />
              {health.status === 'ok' && health.data?.configured ? 'Pret' : 'A verifier'}
            </span>
          </div>

          <div className={'api-card'} data-state={health.status === 'error' ? 'error' : 'ok'}>
            <strong>
              {health.status === 'ok' && health.data?.configured
                ? 'FedaPay connecte'
                : health.status === 'ok'
                  ? 'FedaPay a configurer'
                  : 'FedaPay hors ligne'}
            </strong>
            <p>
              {health.status === 'ok'
                ? `${health.data?.environment} en ${health.data?.currencyIso}`
                : health.error || 'Le backend paiement ne repond pas encore.'}
            </p>
          </div>

          <div className={'payment-status-copy'}>
            <div>
              <span>Callback</span>
              <strong>{health.data?.callbackUrl || '/payments/return'}</strong>
            </div>
            <div>
              <span>Reference</span>
              <strong>{checkoutState.reference || 'Pas encore creee'}</strong>
            </div>
          </div>
        </motion.aside>
      </motion.section>

      <motion.section className={'payments-grid'} initial={'hidden'} animate={'show'} variants={stagger}>
        <motion.div className={'tool-panel'} variants={rise}>
          <div className={'panel-heading'}>
            <div>
              <p className={'eyebrow'}>Offres sandbox</p>
              <h2>Choisir le panier de test</h2>
            </div>
            <span className={'status-chip'}>
              <Receipt size={16} />
              {paymentTiers.length} scenarios
            </span>
          </div>

          <div className={'payment-tier-grid'}>
            {paymentTiers.map((tier) => (
              <button
                key={tier.id}
                type={'button'}
                className={'payment-tier-card'}
                data-active={selectedTierId === tier.id ? 'true' : 'false'}
                aria-pressed={selectedTierId === tier.id}
                onClick={() => setSelectedTierId(tier.id)}
              >
                <div className={'payment-tier-top'}>
                  <strong>{tier.name}</strong>
                  <span>{tier.amount.toLocaleString('fr-FR')} XOF</span>
                </div>
                <p>{tier.highlight}</p>
                <small>{tier.eta}</small>
              </button>
            ))}
          </div>

          <div className={'detail-card payment-brief-card'}>
            <div className={'detail-head'}>
              <BadgeCheck size={18} />
              <strong>{activeTier.name}</strong>
            </div>
            <p className={'ai-output'}>{activeTier.summary}</p>
            <ul className={'mini-list'}>
              {activeTier.bullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </motion.div>

        <motion.div className={'tool-panel tool-panel-main'} variants={rise}>
          <div className={'panel-heading'}>
            <div>
              <p className={'eyebrow'}>Client test</p>
              <h2>Creer une transaction FedaPay en condition reelle.</h2>
            </div>
            <div className={'panel-actions'}>
              <span className={'status-chip'}>
                <CreditCard size={16} />
                {activeTier.amount.toLocaleString('fr-FR')} XOF
              </span>
              <button
                type={'button'}
                className={'primary-action'}
                onClick={handleCheckout}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Creation...' : 'Lancer le checkout'}
                <ArrowRight size={16} />
              </button>
            </div>
          </div>

          <div className={'form-grid'}>
            <label className={'field'}>
              <span>Prenom</span>
              <input
                value={customer.firstname}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, firstname: event.target.value }))
                }
              />
            </label>

            <label className={'field'}>
              <span>Nom</span>
              <input
                value={customer.lastname}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, lastname: event.target.value }))
                }
              />
            </label>

            <label className={'field'}>
              <span>Email</span>
              <input
                type={'email'}
                value={customer.email}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, email: event.target.value }))
                }
              />
            </label>

            <label className={'field'}>
              <span>Telephone</span>
              <input
                value={customer.phone}
                onChange={(event) =>
                  setCustomer((current) => ({ ...current, phone: event.target.value }))
                }
              />
            </label>
          </div>

          <div className={'payment-launch-card'} data-state={checkoutState.status}>
            <div>
              <p className={'eyebrow'}>Checkout</p>
              <h3>{activeTier.name}</h3>
            </div>

            <p className={'ai-output'}>{checkoutState.message}</p>

            <div className={'payment-launch-actions'}>
              <a
                className={checkoutState.checkoutUrl ? 'primary-action' : 'primary-action payment-action-disabled'}
                href={checkoutState.checkoutUrl || '#'}
                target={'_blank'}
                rel={'noreferrer'}
                aria-disabled={checkoutState.checkoutUrl ? 'false' : 'true'}
                onClick={(event) => {
                  if (!checkoutState.checkoutUrl) {
                    event.preventDefault()
                  }
                }}
              >
                Ouvrir FedaPay
                <ExternalLink size={16} />
              </a>
            </div>
          </div>
        </motion.div>
      </motion.section>
    </div>
  )
}
