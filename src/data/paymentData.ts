export interface PaymentTier {
  id: string
  name: string
  amount: number
  highlight: string
  summary: string
  bullets: string[]
  eta: string
}

export interface PaymentEvidence {
  label: string
  value: string
}

export const paymentTiers: PaymentTier[] = [
  {
    id: 'starter-sandbox',
    name: 'Starter Sandbox',
    amount: 2500,
    highlight: 'Le plus rapide pour valider le tunnel.',
    summary:
      'Parfait pour tester la creation de transaction, la redirection FedaPay et le retour de statut.',
    bullets: [
      '1 transaction sandbox prete a lancer',
      'Retour sur page de confirmation dans l app',
      'Montant leger pour valider le parcours',
    ],
    eta: 'Test en moins de 3 minutes',
  },
  {
    id: 'growth-sandbox',
    name: 'Growth Sandbox',
    amount: 8500,
    highlight: 'Le meilleur pour une demo client ou equipe.',
    summary:
      'Utile pour montrer une vraie page de paiement avec un montant plus credible et un brief transactionnel plus complet.',
    bullets: [
      'Experience de checkout plus premium',
      'Reference de transaction exploitable',
      'Ideal pour tourner une video demo',
    ],
    eta: 'Pret pour une revue produit',
  },
  {
    id: 'ops-sandbox',
    name: 'Ops Sandbox',
    amount: 15000,
    highlight: 'Pour stresser un peu plus le tunnel.',
    summary:
      'Format pense pour tester les messages, les callbacks et les captures de parcours avec un panier plus proche du reel.',
    bullets: [
      'Montant plus representatif d une vente',
      'Bon candidat pour tests QA et captures ecran',
      'Facile a verifier au retour',
    ],
    eta: 'Bon pour test final avant go live',
  },
]

export const paymentEvidence: PaymentEvidence[] = [
  { label: 'Provider', value: 'FedaPay sandbox' },
  { label: 'Canal', value: 'Checkout heberge + retour app' },
  { label: 'Infra', value: 'Vercel + fonctions /api' },
]
