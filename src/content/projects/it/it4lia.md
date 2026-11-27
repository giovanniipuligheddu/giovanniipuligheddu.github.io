---
title: Un framework per la generazione di dati sintetici per IT4LIA
org: IT4LIA AI Factory, Sapienza Università di Roma
role: Student Researcher
period: Mar 2026 – oggi
supervisor: Prof. Francesco Leotta
summary: "I gruppi di ricerca hanno bisogno di dataset grandi e realistici, che spesso non si possono raccogliere o condividere. Progetto e sviluppo il framework che li genera su richiesta dietro un’unica API: testo, coppie domanda–risposta, dati tabellari e immagini."
status: "Il codice sarà pubblicato come open source nell’organizzazione GitHub di IT4LIA, con rilascio previsto a dicembre 2026."
diagram: true
tags: [Python, Flask, React, PostgreSQL, Kubernetes, Ray, vLLM, Keycloak, Garage, CTGAN, FLUX]
order: 1
---

- **Da una GPU a un cluster.** Il framework è nato come servizi Docker su una sola GPU AMD. L’ho portato su un cluster Kubernetes (k3s) a tre nodi: due NVIDIA Jetson AGX Orin e una terza macchina che vota soltanto.
- **Una coda dei job con uno scheduler.** Le richieste non girano mai nel processo web. Uno scheduler con un solo leader eletto ammette il lavoro in base alla capacità e all’equità fra utenti. I job dei modelli linguistici sono divisi in unità dimensionate sulla stima dei token, così una risposta troncata viene divisa e ripetuta invece di andare persa.
- **Progettato per sopravvivere a un guasto.** Due copie di ogni servizio, una per Jetson, e PostgreSQL con replica sincrona. L’ho provato staccando un nodo: il database ha accettato di nuovo scritture dopo circa un minuto, senza perdere nessuna scrittura confermata.
- **Modelli serviti e misurati.** Gemma 4 su vLLM con Ray Serve, scelto dopo un confronto diretto con Qwen. Prova di carico fino a 128 richieste insieme, senza errori.
- **Pipeline di generazione.** Testo, question answering e dati tabellari con modelli linguistici; dati tabellari con CTGAN; immagini con FLUX. Sulla GPU AMD ho isolato un memory leak del driver e l’ho aggirato eseguendo le fasi GPU in processi di breve durata.
- **Test end-to-end.** 192 test end-to-end e una matrice di 42 casi sulle regole di rete, superati su Kubernetes.
- **Lavoro di squadra.** Riunioni tecniche e briefing con l’Università di Torino, il CINECA e gli altri partner di IT4LIA.
