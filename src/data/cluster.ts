/**
 * Content of the interactive cluster diagram (components/ClusterDiagram.astro).
 *
 * Source of every fact: the AiFactory-Framework repository (k8s/jetson/*, k8s/NOTE.md,
 * k8s/ARCHITETTURA_JETSON.md), state as of 24 November 2026. Failure timings are the ones
 * measured in fault test 2 of 6 November 2026 (network cable of Jetson B unplugged).
 * No IP addresses, host names or internal paths: this text is public.
 *
 * Italian must have exactly the same shape as English: the `Copy` type enforces it.
 */
import type { Lang } from '../i18n/utils';

/** active: serving · lead: the one in charge (primary, leader, running model) ·
 *  idle: standby, waiting, spare · down: offline · ro: read-only · none: nothing runs here */
export type CellState = 'active' | 'lead' | 'idle' | 'down' | 'ro' | 'none';
export type Col = 0 | 1 | 2; // Jetson A, Jetson B, PC

export interface Cell {
  label: string;
  state: CellState;
}

export interface Row {
  id: string;
  name: string;
  /** Label in the compact hero view. */
  short: string;
  /** What it does, in two or three sentences. */
  detail: string;
  /** Why it was chosen, only where the repository records a reason. */
  why?: string;
  cells: [Cell, Cell, Cell];
}

export interface Step {
  title: string;
  text: string;
  /** Rows to highlight. */
  rows: string[];
  /** Where the job token sits: [row id, column]. */
  token: [string, Col];
  /** Optional measured fact shown under the step. */
  note?: string;
  /** Show the "many units at once" badge on the token. */
  batch?: boolean;
}

export interface FailureEvent {
  /** Seconds after the cable was unplugged; null = not timed in the test. */
  t: number | null;
  text: string;
  changes: { row: string; col: Col; label: string; state: CellState }[];
}

export interface Generator {
  name: string;
  engine: string;
  live: boolean;
}

export interface Machine {
  name: string;
  sub: string;
  /** Shorter name for the compact hero view. */
  short?: string;
}

export interface Copy {
  title: string;
  intro: string;
  machines: [Machine, Machine, Machine];
  rows: Row[];
  steps: Step[];
  failure: {
    button: string;
    reset: string;
    title: string;
    intro: string;
    events: FailureEvent[];
    outcome: string;
    limits: string;
    source: string;
  };
  generators: { title: string; live: string; next: string; items: Generator[] };
  /** The compact, interactive view in the hero. */
  hero: {
    title: string;
    caption: string;
    play: string;
    pause: string;
    again: string;
    scrub: string;
    legend: { lead: string; active: string; idle: string; down: string; ro: string };
  };
  ui: {
    tour: string;
    replay: string;
    prev: string;
    next: string;
    stepOf: string;
    hint: string;
    whyLabel: string;
    close: string;
    offline: string;
    clock: string;
    legendLead: string;
    legendIdle: string;
    snapshot: string;
  };
}

const en: Copy = {
  title: 'How the cluster runs a job',
  intro:
    'Three machines, two copies of every service. Follow a job through the system, open any component, or switch a Jetson off.',
  machines: [
    { name: 'Jetson A', sub: 'AGX Orin, 64 GB' },
    { name: 'Jetson B', sub: 'AGX Orin, 64 GB' },
    { name: 'Third machine', sub: 'vote only, no workloads', short: 'Vote node' },
  ],
  rows: [
    {
      id: 'ingress',
      name: 'Shared address',
      short: 'Address',
      detail:
        'One address on the local network for the whole service. One Jetson announces it; if that Jetson goes down, the other one takes the address over, so users never change URL.',
      cells: [
        { label: 'announces', state: 'lead' },
        { label: 'ready', state: 'idle' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'api',
      name: 'API and web app',
      short: 'API + web',
      detail:
        'Flask API and React app. They validate the request, check the login token, put the job in the queue and answer at once: they never run a job themselves. They keep no state, so both copies serve traffic.',
      cells: [
        { label: 'active', state: 'active' },
        { label: 'active', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'keycloak',
      name: 'Login',
      short: 'Login',
      detail:
        'Keycloak, in two copies that work together and share login sessions through a distributed cache: if one copy dies, users stay logged in through the other.',
      cells: [
        { label: 'active', state: 'active' },
        { label: 'active', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'scheduler',
      name: 'Queue scheduler',
      short: 'Scheduler',
      detail:
        'Decides which work starts and when: free slots per class (40 for the language model), at most 2 active jobs per user, fairness between users. Only one copy decides, the one holding a lock in PostgreSQL; the other takes over within seconds.',
      cells: [
        { label: 'waiting', state: 'idle' },
        { label: 'leader', state: 'lead' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'worker',
      name: 'Queue workers',
      short: 'Workers',
      detail:
        'Claim admitted units of work, call the model and save the rows. A database lock ensures two workers never take the same unit; a unit with no heartbeat for 90 seconds goes back to the queue.',
      cells: [
        { label: 'active', state: 'active' },
        { label: 'active', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'postgres',
      name: 'PostgreSQL',
      short: 'PostgreSQL',
      detail:
        'Holds users’ jobs, the queue and the generated rows. Managed by CloudNativePG with synchronous replication: a write is confirmed only once the standby has it too, so a failover loses nothing.',
      cells: [
        { label: 'standby', state: 'idle' },
        { label: 'primary', state: 'lead' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'garage',
      name: 'Object storage',
      short: 'Storage',
      detail:
        'Garage, S3-compatible, with a copy of every object on each Jetson. With one Jetson down it becomes read-only, by design: nothing is written with a single copy.',
      why: 'Chosen over MinIO, which no longer publishes container images, not even for arm64.',
      cells: [
        { label: 'copy', state: 'active' },
        { label: 'copy', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'ray',
      name: 'Ray on Kubernetes',
      short: 'Ray',
      detail:
        'Runs the models. Each Jetson’s GPU belongs to a single pod, the Ray worker, and Ray places the model processes inside it by the memory they declare.',
      why: 'On Kubernetes a GPU cannot be shared between pods, so sharing happens inside Ray.',
      cells: [
        { label: 'head + GPU worker', state: 'active' },
        { label: 'GPU worker', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'llm',
      name: 'Gemma 4 on vLLM',
      short: 'Gemma 4',
      detail:
        'The language model, Gemma 4 26B-A4B, served by Ray Serve with vLLM, which batches concurrent requests on one GPU. One copy runs; the other Jetson’s GPU worker is the spare.',
      why: 'Picked over Qwen3.6-35B-A3B after a side-by-side test: faster in 8 of 9 tests, and 0 malformed replies against 18.',
      cells: [
        { label: 'running', state: 'lead' },
        { label: 'spare', state: 'idle' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'etcd',
      name: 'Cluster vote',
      short: 'Vote',
      detail:
        'Kubernetes keeps its state in etcd, which works only with a majority of votes. With two Jetsons, one failure would leave 1 vote out of 2; a third machine adds the deciding vote, so any one machine can fail.',
      why: 'The third machine runs nothing else: a taint keeps every workload off it.',
      cells: [
        { label: 'vote', state: 'active' },
        { label: 'vote', state: 'active' },
        { label: 'vote', state: 'active' },
      ],
    },
  ],
  steps: [
    {
      title: 'Request',
      text: 'A user asks for a dataset in the web app. The request reaches the shared address, and either copy of the API can answer.',
      rows: ['ingress', 'api'],
      token: ['api', 0],
    },
    {
      title: 'Login',
      text: 'The API checks the user’s token with Keycloak.',
      rows: ['keycloak'],
      token: ['keycloak', 0],
    },
    {
      title: 'Queue',
      text: 'The API writes the job to PostgreSQL and answers immediately. The write counts only once the standby on the other Jetson has it.',
      rows: ['postgres'],
      token: ['postgres', 1],
    },
    {
      title: 'Admission',
      text: 'The scheduler leader splits the job into units of at most about 2,000 tokens, then admits them by free slots and fairness between users.',
      rows: ['scheduler'],
      token: ['scheduler', 1],
    },
    {
      title: 'Execution',
      text: 'A queue worker claims a unit, which no other worker can take, and sends it to Gemma on Ray Serve.',
      rows: ['worker', 'ray', 'llm'],
      token: ['llm', 0],
    },
    {
      title: 'Result',
      text: 'The generated rows are saved to PostgreSQL once per unit, and the web app shows the progress.',
      rows: ['postgres', 'api'],
      token: ['postgres', 1],
    },
    {
      title: 'In parallel',
      text: 'Up to 40 units run at once on the same GPU, because vLLM batches them. The other Jetson’s GPU stays in reserve.',
      rows: ['llm'],
      token: ['llm', 0],
      batch: true,
      note: 'Load test: no errors up to 128 concurrent requests. Real rush hour from the web app: 500 text variants in 18 min 41 s.',
    },
  ],
  failure: {
    button: 'Switch off Jetson B',
    reset: 'Bring it back',
    title: 'What happens when a Jetson goes down',
    intro: 'Replayed from a real fault test: the network cable of Jetson B was unplugged while the cluster was running.',
    events: [
      {
        t: 0,
        text: 'Cable unplugged. Jetson B is unreachable.',
        changes: [
          { row: 'ingress', col: 1, label: 'offline', state: 'down' },
          { row: 'api', col: 1, label: 'offline', state: 'down' },
          { row: 'keycloak', col: 1, label: 'offline', state: 'down' },
          { row: 'scheduler', col: 1, label: 'offline', state: 'down' },
          { row: 'worker', col: 1, label: 'offline', state: 'down' },
          { row: 'postgres', col: 1, label: 'offline', state: 'down' },
          { row: 'garage', col: 1, label: 'offline', state: 'down' },
          { row: 'ray', col: 1, label: 'offline', state: 'down' },
          { row: 'llm', col: 1, label: 'offline', state: 'down' },
          { row: 'etcd', col: 1, label: 'no vote', state: 'down' },
          { row: 'etcd', col: 0, label: 'majority 2 of 3', state: 'lead' },
          { row: 'etcd', col: 2, label: 'vote', state: 'lead' },
          { row: 'garage', col: 0, label: 'read-only', state: 'ro' },
        ],
      },
      {
        t: 38,
        text: 'Kubernetes marks Jetson B as not ready. etcd never lost its majority.',
        changes: [],
      },
      {
        t: 43,
        text: 'CloudNativePG starts the PostgreSQL failover.',
        changes: [{ row: 'postgres', col: 0, label: 'promoting', state: 'idle' }],
      },
      {
        t: 54,
        text: 'The web app answers again, from Jetson A.',
        changes: [],
      },
      {
        t: 68,
        text: 'PostgreSQL accepts writes on its new primary. No confirmed write was lost.',
        changes: [{ row: 'postgres', col: 0, label: 'primary', state: 'lead' }],
      },
      {
        t: 80,
        text: 'A new scheduler leader takes the lock on Jetson A. The queue moves again.',
        changes: [{ row: 'scheduler', col: 0, label: 'leader', state: 'lead' }],
      },
    ],
    outcome:
      'Service back in about a minute and a half. Ray, with its head on Jetson A, kept running GPU work without any intervention.',
    limits:
      'Limits: storage stays read-only until B returns, and if the Jetson running Gemma fails, the spare needs about 7 minutes to load the model. The test also found slow DNS and stale database connections; the configuration has been fixed since and is due to be measured again.',
    source: 'Fault test of 6 November 2026. Times in seconds after the cable was unplugged.',
  },
  generators: {
    title: 'Generators',
    live: 'running on the cluster',
    next: 'being ported',
    items: [
      { name: 'Text', engine: 'LLM', live: true },
      { name: 'Q&A', engine: 'LLM', live: true },
      { name: 'Tabular data', engine: 'LLM', live: true },
      { name: 'Tabular data', engine: 'CTGAN', live: false },
      { name: 'Images', engine: 'FLUX', live: false },
      { name: 'Defect images', engine: 'FLUX Fill + LoRA', live: false },
    ],
  },
  hero: {
    title: 'The cluster: 10 services on 3 machines',
    caption:
      'Every service runs twice, once on each Jetson; the third machine only votes. Switch Jetson B off to replay a real fault test.',
    play: 'Play',
    pause: 'Pause',
    again: 'Play again',
    scrub: 'Seconds after the cable was unplugged',
    legend: { lead: 'in charge', active: 'serving', idle: 'standby', down: 'offline', ro: 'read-only' },
  },
  ui: {
    tour: 'Follow a job',
    replay: 'Replay',
    prev: 'Previous step',
    next: 'Next step',
    stepOf: 'Step {n} of {total}',
    hint: 'Select a component to see what it does.',
    whyLabel: 'Why',
    close: 'Back to the tour',
    offline: 'offline',
    clock: 't +{s} s',
    legendLead: 'in charge',
    legendIdle: 'standby',
    snapshot: 'A typical placement: primaries and leaders can sit on either Jetson.',
  },
};

const it: Copy = {
  title: 'Come il cluster esegue un job',
  intro:
    'Tre macchine, due copie di ogni servizio. Segui un job nel sistema, apri un componente o spegni una Jetson.',
  machines: [
    { name: 'Jetson A', sub: 'AGX Orin, 64 GB' },
    { name: 'Jetson B', sub: 'AGX Orin, 64 GB' },
    { name: 'Terza macchina', sub: 'solo voto, nessun carico', short: 'Nodo di voto' },
  ],
  rows: [
    {
      id: 'ingress',
      name: 'Indirizzo condiviso',
      short: 'Indirizzo',
      detail:
        'Un solo indirizzo nella rete locale per tutto il servizio. Una Jetson lo annuncia; se si spegne, lo prende l’altra, e gli utenti non cambiano mai URL.',
      cells: [
        { label: 'annuncia', state: 'lead' },
        { label: 'pronta', state: 'idle' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'api',
      name: 'API e web app',
      short: 'API + web',
      detail:
        'API Flask e app React. Validano la richiesta, controllano il token di accesso, mettono il job in coda e rispondono subito: non eseguono mai un job. Non hanno stato, quindi entrambe le copie servono traffico.',
      cells: [
        { label: 'attiva', state: 'active' },
        { label: 'attiva', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'keycloak',
      name: 'Accesso',
      short: 'Accesso',
      detail:
        'Keycloak, in due copie che lavorano insieme e condividono le sessioni in una cache distribuita: se una copia muore, gli utenti restano collegati tramite l’altra.',
      cells: [
        { label: 'attiva', state: 'active' },
        { label: 'attiva', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'scheduler',
      name: 'Scheduler della coda',
      short: 'Scheduler',
      detail:
        'Decide quale lavoro parte e quando: posti liberi per classe (40 per il modello linguistico), al massimo 2 job attivi per utente, equità fra utenti. Decide una sola copia, quella che tiene un lock in PostgreSQL; l’altra subentra in pochi secondi.',
      cells: [
        { label: 'in attesa', state: 'idle' },
        { label: 'leader', state: 'lead' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'worker',
      name: 'Worker della coda',
      short: 'Worker',
      detail:
        'Prendono le unità di lavoro ammesse, chiamano il modello e salvano le righe. Un lock del database garantisce che due worker non prendano mai la stessa unità; un’unità senza segni di vita da 90 secondi torna in coda.',
      cells: [
        { label: 'attivo', state: 'active' },
        { label: 'attivo', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'postgres',
      name: 'PostgreSQL',
      short: 'PostgreSQL',
      detail:
        'Contiene i job degli utenti, la coda e le righe generate. Lo gestisce CloudNativePG con replica sincrona: una scrittura è confermata solo quando ce l’ha anche la standby, quindi un failover non perde niente.',
      cells: [
        { label: 'standby', state: 'idle' },
        { label: 'primaria', state: 'lead' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'garage',
      name: 'Storage a oggetti',
      short: 'Storage',
      detail:
        'Garage, compatibile con S3, con una copia di ogni oggetto su ciascuna Jetson. Con una Jetson spenta passa in sola lettura, per scelta: niente viene scritto in una copia sola.',
      why: 'Scelto al posto di MinIO, che non pubblica più immagini dei container, nemmeno per arm64.',
      cells: [
        { label: 'copia', state: 'active' },
        { label: 'copia', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'ray',
      name: 'Ray su Kubernetes',
      short: 'Ray',
      detail:
        'Esegue i modelli. La GPU di ogni Jetson appartiene a un solo pod, il worker Ray, e Ray vi colloca i processi dei modelli in base alla memoria che dichiarano.',
      why: 'Su Kubernetes una GPU non si divide fra più pod, quindi la condivisione avviene dentro Ray.',
      cells: [
        { label: 'head + worker GPU', state: 'active' },
        { label: 'worker GPU', state: 'active' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'llm',
      name: 'Gemma 4 su vLLM',
      short: 'Gemma 4',
      detail:
        'Il modello linguistico, Gemma 4 26B-A4B, servito da Ray Serve con vLLM, che raggruppa le richieste concorrenti su una sola GPU. Gira una copia; il worker GPU dell’altra Jetson è la riserva.',
      why: 'Scelto al posto di Qwen3.6-35B-A3B dopo un confronto diretto: più veloce in 8 test su 9 e 0 risposte malformate contro 18.',
      cells: [
        { label: 'in funzione', state: 'lead' },
        { label: 'riserva', state: 'idle' },
        { label: '', state: 'none' },
      ],
    },
    {
      id: 'etcd',
      name: 'Voto del cluster',
      short: 'Voto',
      detail:
        'Kubernetes tiene il suo stato in etcd, che funziona solo con la maggioranza dei voti. Con due Jetson un guasto lascerebbe 1 voto su 2; una terza macchina aggiunge il voto decisivo, così può cadere una macchina qualsiasi.',
      why: 'La terza macchina non esegue altro: un taint tiene lontano ogni carico di lavoro.',
      cells: [
        { label: 'voto', state: 'active' },
        { label: 'voto', state: 'active' },
        { label: 'voto', state: 'active' },
      ],
    },
  ],
  steps: [
    {
      title: 'Richiesta',
      text: 'Un utente chiede un dataset dalla web app. La richiesta arriva all’indirizzo condiviso e può rispondere l’una o l’altra copia dell’API.',
      rows: ['ingress', 'api'],
      token: ['api', 0],
    },
    {
      title: 'Accesso',
      text: 'L’API verifica il token dell’utente con Keycloak.',
      rows: ['keycloak'],
      token: ['keycloak', 0],
    },
    {
      title: 'Coda',
      text: 'L’API scrive il job su PostgreSQL e risponde subito. La scrittura conta solo quando ce l’ha anche la standby sull’altra Jetson.',
      rows: ['postgres'],
      token: ['postgres', 1],
    },
    {
      title: 'Ammissione',
      text: 'Lo scheduler leader divide il job in unità da circa 2.000 token al massimo, poi le ammette in base ai posti liberi e all’equità fra utenti.',
      rows: ['scheduler'],
      token: ['scheduler', 1],
    },
    {
      title: 'Esecuzione',
      text: 'Un worker della coda prende un’unità, che nessun altro worker può prendere, e la manda a Gemma su Ray Serve.',
      rows: ['worker', 'ray', 'llm'],
      token: ['llm', 0],
    },
    {
      title: 'Risultato',
      text: 'Le righe generate vengono salvate su PostgreSQL una volta per unità, e la web app mostra l’avanzamento.',
      rows: ['postgres', 'api'],
      token: ['postgres', 1],
    },
    {
      title: 'In parallelo',
      text: 'Fino a 40 unità girano insieme sulla stessa GPU, perché vLLM le raggruppa. La GPU dell’altra Jetson resta di riserva.',
      rows: ['llm'],
      token: ['llm', 0],
      batch: true,
      note: 'Prova di carico: nessun errore fino a 128 richieste insieme. Rush hour vera dalla web app: 500 varianti di testo in 18 min 41 s.',
    },
  ],
  failure: {
    button: 'Spegni la Jetson B',
    reset: 'Riaccendila',
    title: 'Cosa succede quando una Jetson si spegne',
    intro: 'Ricostruito da una prova di guasto reale: il cavo di rete della Jetson B è stato staccato con il cluster in funzione.',
    events: [
      {
        t: 0,
        text: 'Cavo staccato. La Jetson B non è raggiungibile.',
        changes: [
          { row: 'ingress', col: 1, label: 'spenta', state: 'down' },
          { row: 'api', col: 1, label: 'spenta', state: 'down' },
          { row: 'keycloak', col: 1, label: 'spenta', state: 'down' },
          { row: 'scheduler', col: 1, label: 'spenta', state: 'down' },
          { row: 'worker', col: 1, label: 'spenta', state: 'down' },
          { row: 'postgres', col: 1, label: 'spenta', state: 'down' },
          { row: 'garage', col: 1, label: 'spenta', state: 'down' },
          { row: 'ray', col: 1, label: 'spenta', state: 'down' },
          { row: 'llm', col: 1, label: 'spenta', state: 'down' },
          { row: 'etcd', col: 1, label: 'nessun voto', state: 'down' },
          { row: 'etcd', col: 0, label: 'maggioranza 2 su 3', state: 'lead' },
          { row: 'etcd', col: 2, label: 'voto', state: 'lead' },
          { row: 'garage', col: 0, label: 'sola lettura', state: 'ro' },
        ],
      },
      {
        t: 38,
        text: 'Kubernetes segna la Jetson B come non pronta. etcd non ha mai perso la maggioranza.',
        changes: [],
      },
      {
        t: 43,
        text: 'CloudNativePG avvia il failover di PostgreSQL.',
        changes: [{ row: 'postgres', col: 0, label: 'in promozione', state: 'idle' }],
      },
      {
        t: 54,
        text: 'La web app risponde di nuovo, dalla Jetson A.',
        changes: [],
      },
      {
        t: 68,
        text: 'PostgreSQL accetta scritture sulla nuova primaria. Nessuna scrittura confermata è andata persa.',
        changes: [{ row: 'postgres', col: 0, label: 'primaria', state: 'lead' }],
      },
      {
        t: 80,
        text: 'Un nuovo leader dello scheduler prende il lock sulla Jetson A. La coda riparte.',
        changes: [{ row: 'scheduler', col: 0, label: 'leader', state: 'lead' }],
      },
    ],
    outcome:
      'Servizio di nuovo disponibile in circa un minuto e mezzo. Ray, con la head sulla Jetson A, ha continuato a eseguire il lavoro sulla GPU senza alcun intervento.',
    limits:
      'Limiti: lo storage resta in sola lettura finché B non torna, e se cade la Jetson con Gemma la riserva impiega circa 7 minuti a caricare il modello. La prova ha trovato anche un DNS lento e connessioni al database rimaste appese: la configurazione è stata corretta e va rimisurata.',
    source: 'Prova di guasto del 6 novembre 2026. Tempi in secondi dal distacco del cavo.',
  },
  generators: {
    title: 'Generatori',
    live: 'in funzione sul cluster',
    next: 'in arrivo',
    items: [
      { name: 'Testi', engine: 'LLM', live: true },
      { name: 'Q&A', engine: 'LLM', live: true },
      { name: 'Dati tabellari', engine: 'LLM', live: true },
      { name: 'Dati tabellari', engine: 'CTGAN', live: false },
      { name: 'Immagini', engine: 'FLUX', live: false },
      { name: 'Immagini di difetti', engine: 'FLUX Fill + LoRA', live: false },
    ],
  },
  hero: {
    title: 'Il cluster: 10 servizi su 3 macchine',
    caption:
      'Ogni servizio gira due volte, una per Jetson; la terza macchina vota soltanto. Spegni la Jetson B per rivedere una prova di guasto reale.',
    play: 'Riproduci',
    pause: 'Pausa',
    again: 'Riproduci di nuovo',
    scrub: 'Secondi dal distacco del cavo',
    legend: { lead: 'al comando', active: 'in servizio', idle: 'di riserva', down: 'spenta', ro: 'sola lettura' },
  },
  ui: {
    tour: 'Segui un job',
    replay: 'Riguarda',
    prev: 'Passo precedente',
    next: 'Passo successivo',
    stepOf: 'Passo {n} di {total}',
    hint: 'Seleziona un componente per vedere cosa fa.',
    whyLabel: 'Perché',
    close: 'Torna al percorso',
    offline: 'spenta',
    clock: 't +{s} s',
    legendLead: 'al comando',
    legendIdle: 'di riserva',
    snapshot: 'Una disposizione tipica: primarie e leader possono stare su l’una o l’altra Jetson.',
  },
};

export const clusterCopy: Record<Lang, Copy> = { en, it };

/**
 * Order in which the hero's boot sequence lights the rows: each service after the ones it
 * depends on (the vote first, the API last). A dependency order, not a measured start-up
 * timeline, so the boot shows no times.
 */
export const bootOrder = ['etcd', 'ingress', 'postgres', 'garage', 'keycloak', 'ray', 'llm', 'scheduler', 'worker', 'api'] as const;
