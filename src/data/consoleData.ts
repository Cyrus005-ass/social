export type IconKey =
  | 'radar'
  | 'calendar'
  | 'workflow'
  | 'messages'
  | 'layers'
  | 'sparkles'
  | 'trending'
  | 'send'
  | 'shield'
  | 'bot'
  | 'chart'
  | 'megaphone'
  | 'pen'
  | 'flame'
  | 'search'

export type SegmentId = 'launch' | 'commerce' | 'media'
export type Temperature = 'Hot' | 'Warm' | 'Watch'
export type Tone = 'ember' | 'lagoon' | 'sun' | 'cobalt'

export interface QuickMetric {
  value: string
  label: string
}

export interface QueueItem {
  slot: string
  title: string
  meta: string
}

export interface BoardCard {
  title: string
  note: string
  icon: IconKey
}

export interface Segment {
  id: SegmentId
  label: string
  kicker: string
  promise: string
  cadence: string
  response: string
  channels: string[]
  queue: QueueItem[]
  pulse: string[]
  board: BoardCard[]
}

export interface AgentStack {
  name: string
  icon: IconKey
  tone: Tone
  summary: string
  bullets: string[]
}

export interface WorkflowStep {
  index: string
  title: string
  body: string
  icon: IconKey
}

export interface SignalCard {
  id: string
  title: string
  category: string
  temperature: Temperature
  source: string
  momentum: string
  summary: string
  hook: string
  response: string
  channels: string[]
}

export interface WatchNote {
  title: string
  detail: string
  owner: string
  eta: string
}

export interface Blueprint {
  id: string
  name: string
  objective: string
  summary: string
  leadChannel: string
  cadence: string
  deliverables: string[]
  approvals: string[]
  beats: string[]
  risks: string[]
}

export interface LaneCard {
  title: string
  metric: string
  detail: string
  icon: IconKey
}

export interface ChannelLane {
  name: string
  readiness: string
  note: string
}

export const topSignals: QuickMetric[] = [
  { value: '12', label: 'sprints actifs' },
  { value: '86', label: 'hooks testes' },
  { value: '< 6h', label: 'fenetre de retour' },
]

export const consoleLanes: LaneCard[] = [
  {
    title: 'Cadence',
    metric: 'Stable',
    detail: 'Trois flux tournent sans collision de publication.',
    icon: 'calendar',
  },
  {
    title: 'Signal',
    metric: '11 pics',
    detail: 'Deux signaux chauds sont encore sous-exploites ce matin.',
    icon: 'radar',
  },
  {
    title: 'Qualite',
    metric: '92%',
    detail: 'Le taux de validation reste haut sans geler le studio.',
    icon: 'shield',
  },
]

export const segments: Segment[] = [
  {
    id: 'launch',
    label: 'Lancement',
    kicker: 'Pour une marque qui doit prendre la parole vite sans se diluer.',
    promise: 'Donner une voix claire des la premiere semaine.',
    cadence: '4 posts, 2 reels, 1 email',
    response: '4h12',
    channels: ['Instagram', 'TikTok', 'Newsletter'],
    queue: [
      {
        slot: '08:30',
        title: 'Hero reel: probleme, preuve, offre',
        meta: 'Story Lab vers validation',
      },
      {
        slot: '11:00',
        title: 'Carrousel de credibilite client',
        meta: 'Planner vers studio',
      },
      {
        slot: '16:30',
        title: 'FAQ commentaire chaud',
        meta: 'Community Loop pret',
      },
    ],
    pulse: [
      'Objectif: notoriete haute',
      'Format fort: face cam et social proof',
      'Guardrail: un message cle par jour',
    ],
    board: [
      {
        title: 'Studio',
        note: 'Deux scripts, un carrousel et une coupe verticale sont prets.',
        icon: 'sparkles',
      },
      {
        title: 'Diffusion',
        note: 'Les canaux restent synchronises pour garder le meme angle partout.',
        icon: 'send',
      },
      {
        title: 'Community',
        note: 'Une FAQ de reponse couvre les objections et demandes produit.',
        icon: 'messages',
      },
    ],
  },
  {
    id: 'commerce',
    label: 'E-commerce',
    kicker: 'Pour une boutique qui veut pousser des temps forts sans casser sa marque.',
    promise: 'Brancher les contenus sur les bonnes sequences de conversion.',
    cadence: '3 drops, 5 stories, 2 emails',
    response: '3h05',
    channels: ['Instagram', 'Pinterest', 'Email'],
    queue: [
      {
        slot: '09:00',
        title: 'Story produit avec preuve matiere',
        meta: 'Studio vers drop page',
      },
      {
        slot: '13:15',
        title: 'Pin guide pour panier moyen',
        meta: 'Scout vers Planner',
      },
      {
        slot: '18:00',
        title: 'Email recap avant fermeture',
        meta: 'Automation verrouillee',
      },
    ],
    pulse: [
      'Objectif: conversion assistee',
      'Format fort: comparaison et usage reel',
      'Guardrail: une promesse commerciale par vague',
    ],
    board: [
      {
        title: 'Studio',
        note: 'Les creatives mettent en avant usage, prix et preuve en une seule passe.',
        icon: 'sparkles',
      },
      {
        title: 'Diffusion',
        note: 'Pinterest, email et social poussent la meme offre selon leur tempo.',
        icon: 'send',
      },
      {
        title: 'Community',
        note: 'Les objections achat et livraison sont deja converties en reponses pretes.',
        icon: 'messages',
      },
    ],
  },
  {
    id: 'media',
    label: 'Media',
    kicker: 'Pour une equipe qui vit au rythme de l actu et doit publier avec discipline.',
    promise: 'Passer du flux brut a une ligne editoriale rapide et coherente.',
    cadence: '6 capsules, 1 live, 1 recap',
    response: '1h48',
    channels: ['X', 'LinkedIn', 'YouTube'],
    queue: [
      {
        slot: '07:45',
        title: 'Signal du matin a transformer en angle',
        meta: 'Scout vers desk editor',
      },
      {
        slot: '12:20',
        title: 'Capsule react avec invite',
        meta: 'Story Lab vers tournage',
      },
      {
        slot: '20:00',
        title: 'Recap live avec takeaways',
        meta: 'Diffusion multiformat',
      },
    ],
    pulse: [
      'Objectif: vitesse de reaction',
      'Format fort: capsule reactive et recap utile',
      'Guardrail: toujours revenir a un angle editorial',
    ],
    board: [
      {
        title: 'Studio',
        note: 'Le bureau de production garde un format reconnaissable meme en urgence.',
        icon: 'sparkles',
      },
      {
        title: 'Diffusion',
        note: 'Le meme sujet sort en capsule, live tease et recap sans duplication lourde.',
        icon: 'send',
      },
      {
        title: 'Community',
        note: 'Les reponses a chaud restent factuelles et alignent la ligne editoriale.',
        icon: 'messages',
      },
    ],
  },
]

export const agentStacks: AgentStack[] = [
  {
    name: 'Scout',
    icon: 'radar',
    tone: 'ember',
    summary:
      'Repere les signaux faibles, les sujets montants et les questions recurrentes.',
    bullets: [
      'Veille marque, creators et concurrents dans un seul flux',
      'Liste de hooks reutilisables en moins de dix minutes',
    ],
  },
  {
    name: 'Planner',
    icon: 'calendar',
    tone: 'lagoon',
    summary:
      'Traduit la strategie en calendrier, rythme de diffusion et arbitrages clairs.',
    bullets: [
      'Cadence multi-canaux avec priorites visibles pour toute l equipe',
      'Fenetre de republication et slots de review deja poses',
    ],
  },
  {
    name: 'Story Lab',
    icon: 'workflow',
    tone: 'sun',
    summary:
      'Transforme chaque angle en scripts, carrousels et briefs visuels utilisables.',
    bullets: [
      'Templates de narration adaptables par segment et par canal',
      'Hooks, CTA et variantes de format prets pour le studio',
    ],
  },
  {
    name: 'Community Loop',
    icon: 'messages',
    tone: 'cobalt',
    summary:
      'Prepare les reponses, garde la tonalite et remonte les objections utiles.',
    bullets: [
      'Playbooks pour commentaires sensibles et messages repetitifs',
      'Boucle feedback vers produit, ventes et contenu de la semaine suivante',
    ],
  },
]

export const workflowSteps: WorkflowStep[] = [
  {
    index: '01',
    title: 'Signal capture',
    body: 'Scout pousse tendances, objections et pegs culturels dans un meme flux.',
    icon: 'radar',
  },
  {
    index: '02',
    title: 'Cadence decidee',
    body: 'Planner verrouille les priorites, les slots et les dependances entre canaux.',
    icon: 'layers',
  },
  {
    index: '03',
    title: 'Creation guidee',
    body: 'Story Lab produit des angles, scripts et variations pretes pour le studio.',
    icon: 'sparkles',
  },
  {
    index: '04',
    title: 'Mesure et apprentissage',
    body: 'La boucle communautaire renvoie ce qui doit changer des la prochaine semaine.',
    icon: 'trending',
  },
]

export const signalBoard: SignalCard[] = [
  {
    id: 'creator-proof',
    title: 'Les preuves en backstage performent mieux que les promesses polish',
    category: 'Creator signal',
    temperature: 'Hot',
    source: 'TikTok + Instagram',
    momentum: 'x2.3 sur 72h',
    summary: 'Les audiences repondent mieux aux formats ou la preuve arrive avant le branding.',
    hook: 'Montre la preuve avant le pitch, puis laisse la marque fermer la boucle.',
    response: 'Couper les intros, ouvrir sur usage ou resultat visible.',
    channels: ['Reel', 'UGC ad', 'Story'],
  },
  {
    id: 'faq-friction',
    title: 'Les questions prix et livraison remontent plus vite que les demandes produit',
    category: 'Comment cluster',
    temperature: 'Hot',
    source: 'Inbox + commentaires',
    momentum: '31 mentions ce matin',
    summary: 'Le volume de friction logistique commence a ralentir la conversion en DM.',
    hook: 'Traiter le prix comme une comparaison d usage, pas comme une defense seche.',
    response: 'Pousser un bloc FAQ video et un carrousel livraison ultra concret.',
    channels: ['Comment reply', 'Email', 'Carousel'],
  },
  {
    id: 'founder-voice',
    title: 'La voix du fondateur reste le format le plus credibilisant sur LinkedIn',
    category: 'Authority',
    temperature: 'Warm',
    source: 'LinkedIn benchmark',
    momentum: '18 posts benchmarkes',
    summary: 'Les posts qui signent une conviction claire battent les recaps impersonnels.',
    hook: 'Un point de vue tranche vaut mieux qu un resume trop neutre.',
    response: 'Installer une serie de positions courtes avec CTA vers newsletter.',
    channels: ['LinkedIn post', 'Newsletter'],
  },
  {
    id: 'comparison-content',
    title: 'Les comparatifs simples debloquent le panier moyen sur Pinterest',
    category: 'Commerce',
    temperature: 'Warm',
    source: 'Pinterest + shop analytics',
    momentum: 'CTR +19% vs semaine passee',
    summary: 'Le contenu compare usage, taille ou resultat et facilite la projection achat.',
    hook: 'Comparer sans surcharger: une variable par visuel, une conclusion claire.',
    response: 'Decliner trois pins guides sur les top objections produit.',
    channels: ['Pin', 'Landing block', 'Email tease'],
  },
  {
    id: 'live-recap',
    title: 'Les recaps live formats en takeaways gagnent du terrain en media',
    category: 'Editorial',
    temperature: 'Watch',
    source: 'YouTube + X',
    momentum: 'Watchlist',
    summary: 'Le live seul fatigue, mais les recaps structures restent consultes plus longtemps.',
    hook: 'Raconter ce qu on retient, pas seulement ce qui s est passe.',
    response: 'Tester un recap 5 points dans les deux heures suivant le live.',
    channels: ['Shorts', 'Thread', 'Newsletter'],
  },
  {
    id: 'micro-brief',
    title: 'Les briefs internes trop longs ralentissent le studio',
    category: 'Ops',
    temperature: 'Watch',
    source: 'Retro equipe',
    momentum: '5 retros concordantes',
    summary: 'Quand le studio recoit trop de contexte, il produit moins de variantes utiles.',
    hook: 'Un angle, un objectif, un format: le reste doit vivre ailleurs.',
    response: 'Passer a un format de brief en trois blocs et une annexe optionnelle.',
    channels: ['Internal ops'],
  },
]

export const watchNotes: WatchNote[] = [
  {
    title: 'War room samedi',
    detail: 'Preparer trois reponses pre-validees pour le drop accessoire.',
    owner: 'Community Loop',
    eta: 'Demain 09:00',
  },
  {
    title: 'Serie founder memo',
    detail: 'Transformer les notes vocales du fondateur en posts conviction.',
    owner: 'Story Lab',
    eta: 'Aujourd hui',
  },
  {
    title: 'FAQ livraison',
    detail: 'Sortir une video courte qui traite cout, delai et retour.',
    owner: 'Planner',
    eta: 'Ce soir',
  },
  {
    title: 'Recap live template',
    detail: 'Poser un canevas 5 takeaways reutilisable pour les prochains directs.',
    owner: 'Scout',
    eta: '48h',
  },
]

export const sprintBlueprints: Blueprint[] = [
  {
    id: 'voice-launch',
    name: 'Sprint voice launch',
    objective: 'Installer une prise de parole claire sur 7 jours.',
    summary: 'Ideal pour une marque qui doit poser sa promesse, sa preuve et sa reponse aux objections.',
    leadChannel: 'Instagram',
    cadence: '1 hero reel, 2 carrousels, 1 email, 1 bloc FAQ',
    deliverables: [
      'Hero reel en face cam',
      'Carrousel preuve client',
      'FAQ commentaire chaud',
      'Email recap + CTA',
    ],
    approvals: [
      'Positionnement et claim principal',
      'Preuves sociales ou chiffres utilises',
      'CTA unique sur l ensemble du sprint',
    ],
    beats: [
      'Jour 1: probleme + preuve',
      'Jour 3: objection majeure',
      'Jour 5: comparaison simple',
      'Jour 7: recap et CTA',
    ],
    risks: [
      'Trop de messages secondaires',
      'Intro video trop longue',
      'FAQ non synchronisee avec le support',
    ],
  },
  {
    id: 'commerce-burst',
    name: 'Commerce burst',
    objective: 'Connecter le contenu a une fenetre de conversion courte.',
    summary: 'Pense pour les drops, offres limitees ou pushes de panier moyen.',
    leadChannel: 'Pinterest',
    cadence: '3 pins guides, 2 stories, 1 email, 1 refresh landing',
    deliverables: [
      'Pin comparatif usage',
      'Story preuve matiere',
      'Email fermeture de fenetre',
      'Bloc reassurance livraison',
    ],
    approvals: [
      'Prix et promo affiches',
      'Stocks ou urgence verifiee',
      'Promesse commerciale legale',
    ],
    beats: [
      'Pre-heat la veille',
      'Drop le matin',
      'Reassurance a midi',
      'Dernier rappel le soir',
    ],
    risks: [
      'Visuels trop jolis, pas assez explicites',
      'Promotions contradictoires entre canaux',
      'Call to action noye',
    ],
  },
  {
    id: 'media-reactive',
    name: 'Media reactive',
    objective: 'Transformer un signal d actualite en couverture editoriale utile.',
    summary: 'Convient aux equipes qui publient vite mais veulent garder une ligne claire.',
    leadChannel: 'YouTube Shorts',
    cadence: '2 capsules, 1 live tease, 1 recap takeaways, 1 thread',
    deliverables: [
      'Capsule reaction 45 secondes',
      'Thread de cadrage',
      'Tease live 15 secondes',
      'Recap 5 takeaways',
    ],
    approvals: [
      'Angle editorial choisi',
      'Sources et faits verifies',
      'Ligne de moderation fixee',
    ],
    beats: [
      'Signal du matin',
      'Capsule midi',
      'Live tease fin de journee',
      'Recap avant 22h',
    ],
    risks: [
      'Reaction trop generique',
      'Mauvaise hierarchie des faits',
      'Moderation tardive',
    ],
  },
]

export const channelLibrary: ChannelLane[] = [
  {
    name: 'Instagram',
    readiness: 'Pret',
    note: 'Bonne reserve de hooks et creatives verticales.',
  },
  {
    name: 'TikTok',
    readiness: 'A confirmer',
    note: 'Le ton est bon, mais les ouvertures doivent etre plus courtes.',
  },
  {
    name: 'Newsletter',
    readiness: 'Pret',
    note: 'Le template recap convertit bien quand il part le soir.',
  },
  {
    name: 'Pinterest',
    readiness: 'En test',
    note: 'Canal utile pour les comparatifs, encore sous-exploite en volume.',
  },
]

export const reviewModes = [
  'Lean review',
  'Brand council',
  'War room',
] as const
