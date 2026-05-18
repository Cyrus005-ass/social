import { useEffect, useMemo, useState } from 'react'
import { motion } from 'framer-motion'
import { BadgeCheck, Clock3, Receipt, RotateCcw, ShieldAlert } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchFedaPayTransaction, type FedaPayTransactionResponse } from '../lib/api'
import { rise, stagger } from '../lib/motion'

function inferTransactionId(searchParams: URLSearchParams) {
  return (
    searchParams.get('id') ||
    searchParams.get('transaction_id') ||
    searchParams.get('transaction') ||
    ''
  ).trim()
}

export function PaymentReturnPage() {
  const [searchParams] = useSearchParams()
  const transactionId = useMemo(() => inferTransactionId(searchParams), [searchParams])
  const missingTransactionError =
    'Aucun identifiant de transaction n a ete trouve dans l URL de retour.'
  const [state, setState] = useState<{
    requestId: string
    status: 'idle' | 'loading' | 'ok' | 'error'
    data: FedaPayTransactionResponse | null
    error: string | null
  }>({
    requestId: transactionId,
    status: transactionId ? 'loading' : 'error',
    data: null,
    error: transactionId ? null : missingTransactionError,
  })

  const resolvedState =
    transactionId && state.requestId !== transactionId
      ? {
          requestId: transactionId,
          status: 'loading' as const,
          data: null,
          error: null,
        }
      : state

  useEffect(() => {
    if (!transactionId) {
      return
    }

    let cancelled = false

    fetchFedaPayTransaction(transactionId)
      .then((data) => {
        if (cancelled) {
          return
        }

        setState({ requestId: transactionId, status: 'ok', data, error: null })
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return
        }

        setState({
          requestId: transactionId,
          status: 'error',
          data: null,
          error: error instanceof Error ? error.message : 'fedapay_status_failed',
        })
      })

    return () => {
      cancelled = true
    }
  }, [transactionId])

  const transaction = resolvedState.data?.transaction || null

  return (
    <div className={'page-stack'}>
      <motion.section className={'return-grid'} initial={'hidden'} animate={'show'} variants={stagger}>
        <motion.div className={'tool-panel tool-panel-main'} variants={rise}>
          <div className={'panel-heading'}>
            <div>
              <p className={'eyebrow'}>Retour sandbox</p>
              <h2>Verification du paiement FedaPay</h2>
            </div>
            <span className={'status-chip'}>
              {resolvedState.status === 'ok' && transaction?.paid ? (
                <BadgeCheck size={16} />
              ) : resolvedState.status === 'loading' ? (
                <Clock3 size={16} />
              ) : (
                <ShieldAlert size={16} />
              )}
              {resolvedState.status === 'ok' && transaction?.paid
                ? 'Paiement confirme'
                : resolvedState.status === 'loading'
                  ? 'Verification'
                  : 'Controle manuel'}
            </span>
          </div>

          <div className={'payment-return-card'} data-state={resolvedState.status}>
            <strong>
              {resolvedState.status === 'ok' && transaction?.paid
                ? 'Le sandbox indique un paiement reussi.'
                : resolvedState.status === 'ok'
                  ? 'La transaction existe mais n est pas encore marquee comme payee.'
                  : resolvedState.status === 'loading'
                    ? 'Lecture du statut en cours...'
                    : 'Impossible de confirmer la transaction pour le moment.'}
            </strong>
            <p>
              {resolvedState.status === 'error'
                ? resolvedState.error
                : transaction?.status || 'Attente de retour FedaPay.'}
            </p>
          </div>

          <div className={'summary-grid'}>
            <article className={'summary-card'}>
              <span>Transaction</span>
              <strong>{transaction?.id || transactionId || 'Inconnue'}</strong>
              <p>Reference: {transaction?.reference || 'pas encore remontee'}</p>
            </article>
            <article className={'summary-card'}>
              <span>Montant</span>
              <strong>
                {transaction?.amount ? `${transaction.amount.toLocaleString('fr-FR')} XOF` : 'Non lu'}
              </strong>
              <p>Environnement: {resolvedState.data?.environment || 'sandbox'}</p>
            </article>
          </div>
        </motion.div>

        <motion.aside className={'tool-panel'} variants={rise}>
          <div className={'detail-card'}>
            <div className={'detail-head'}>
              <Receipt size={18} />
              <strong>Lecture rapide</strong>
            </div>
            <ul className={'mini-list'}>
              <li>Si le statut est `approved` ou `transferred`, le test sandbox est valide.</li>
              <li>Si rien ne remonte, verifie l URL de callback et la variable `FEDAPAY_SECRET_KEY`.</li>
              <li>Tu peux refaire un test depuis le module paiement sans quitter l interface.</li>
            </ul>
          </div>

          <div className={'payment-return-actions'}>
            <Link className={'primary-action'} to={'/payments'}>
              Refaire un test
              <RotateCcw size={16} />
            </Link>
            <Link className={'text-link'} to={'/'}>
              Retour cockpit
            </Link>
          </div>
        </motion.aside>
      </motion.section>
    </div>
  )
}
