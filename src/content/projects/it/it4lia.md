---
title: Un framework per la generazione di dati sintetici per IT4LIA
org: IT4LIA AI Factory, Sapienza Università di Roma
role: Student Researcher
period: Mar 2026 – oggi
supervisor: Prof. Francesco Leotta
summary: "I gruppi di ricerca hanno bisogno di dataset grandi e realistici, che spesso non si possono raccogliere né condividere. Progetto e sviluppo il framework che li genera su richiesta, dietro un’unica API: testo, coppie domanda–risposta, dati tabellari e immagini."
status: "Il codice sarà pubblicato come open source nell’organizzazione GitHub di IT4LIA, con rilascio previsto a dicembre 2026."
diagram: true
tags: [Python, Flask, React, PostgreSQL, Kubernetes, Ray, vLLM, Keycloak, Garage, CTGAN, FLUX]
order: 1
specs:
  - group: Cluster
    rows:
      - parameter: Macchine
        value: "3"
        conditions: 2 × NVIDIA Jetson AGX Orin 64 GB e una macchina che vota soltanto
      - parameter: Copie di ogni servizio
        value: "2"
        conditions: una su ciascuna Jetson
  - group: "Prova di guasto del 6 novembre 2026: staccato il cavo di rete della Jetson B"
    rows:
      - parameter: Web app di nuovo raggiungibile
        value: 54 s
      - parameter: Database di nuovo in scrittura
        value: 68 s
        conditions: failover di CloudNativePG
      - parameter: Coda di nuovo in movimento
        value: 80 s
        conditions: un nuovo leader dello scheduler prende il lock
      - parameter: Scritture confermate perse
        value: "0"
        conditions: replica sincrona
  - group: Modello linguistico
    rows:
      - parameter: Modello
        value: Gemma 4 26B-A4B su vLLM
        conditions: scelto al posto di Qwen3.6-35B-A3B, più veloce in 8 test su 9, 0 risposte malformate contro 18
      - parameter: Richieste concorrenti senza errori
        value: "128"
        conditions: prova di carico
      - parameter: Unità insieme su una GPU
        value: fino a 40
        conditions: raggruppate da vLLM
      - parameter: Un lavoro reale dalla web app
        value: 18 min 41 s
        conditions: 500 varianti di testo
      - parameter: Modello di nuovo attivo dopo la perdita della sua Jetson
        value: circa 7 min
        conditions: la riserva carica il modello
  - group: Test
    rows:
      - parameter: Test end-to-end
        value: "192"
        conditions: superati su Kubernetes
      - parameter: Casi sulle regole di rete
        value: "42"
---

- Ho portato il framework da servizi Docker su una sola GPU AMD a un cluster Kubernetes (k3s) di tre macchine: due NVIDIA Jetson AGX Orin e una terza che vota soltanto.
- Sulla GPU AMD ho ricondotto un memory leak al driver e l’ho aggirato eseguendo ogni fase GPU in un processo di breve durata.
- Le richieste non girano mai nel processo web. Finiscono in una coda su PostgreSQL, e uno scheduler con un solo leader eletto ammette il lavoro in base alla capacità libera e all’equità fra utenti.
- I job dei modelli linguistici sono divisi in unità dimensionate su una stima dei token, così una risposta troncata viene divisa e ripetuta invece di andare persa.
- Ogni servizio ha due copie, una per Jetson, e PostgreSQL replica in modo sincrono. L’ho provato staccando il cavo di rete di un nodo con il cluster in funzione: il database ha ripreso a scrivere dopo 68 secondi senza perdere nessuna scrittura confermata.
- Ho scelto Gemma 4 al posto di Qwen dopo averli fatti girare sugli stessi test, e lo servo con vLLM su Ray Serve.
- I generatori coprono testo, question answering e dati tabellari con modelli linguistici, dati tabellari con CTGAN e immagini con FLUX.
- Presento l’avanzamento nelle riunioni tecniche con l’Università di Torino, il CINECA e gli altri partner di IT4LIA.
