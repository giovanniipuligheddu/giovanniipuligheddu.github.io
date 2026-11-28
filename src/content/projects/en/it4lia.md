---
title: A synthetic data generation framework for IT4LIA
org: IT4LIA AI Factory, Sapienza University of Rome
role: Student Researcher
period: Mar 2026 – present
supervisor: Prof. Francesco Leotta
summary: "Research teams need large, realistic datasets that often can’t be collected or shared. I design and build the framework that generates them on request, behind one API: text, question–answer pairs, tabular data and images."
status: "The code will be released as open source under the IT4LIA organisation on GitHub, planned for December 2026."
diagram: true
tags: [Python, Flask, React, PostgreSQL, Kubernetes, Ray, vLLM, Keycloak, Garage, CTGAN, FLUX]
order: 1
specs:
  - group: Cluster
    rows:
      - parameter: Machines
        value: "3"
        conditions: 2 × NVIDIA Jetson AGX Orin 64 GB, and one machine that only votes
      - parameter: Copies of each service
        value: "2"
        conditions: one on each Jetson
  - group: "Fault test, 6 November 2026: the network cable of Jetson B unplugged"
    rows:
      - parameter: Web app answering again
        value: 54 s
      - parameter: Database accepting writes again
        value: 68 s
        conditions: CloudNativePG failover
      - parameter: Queue moving again
        value: 80 s
        conditions: a new scheduler leader takes the lock
      - parameter: Confirmed writes lost
        value: "0"
        conditions: synchronous replication
  - group: Language model
    rows:
      - parameter: Model
        value: Gemma 4 26B-A4B on vLLM
        conditions: chosen over Qwen3.6-35B-A3B, faster in 8 of 9 tests, 0 malformed replies against 18
      - parameter: Concurrent requests without errors
        value: "128"
        conditions: load test
      - parameter: Units running together on one GPU
        value: up to 40
        conditions: batched by vLLM
      - parameter: A real job from the web app
        value: 18 min 41 s
        conditions: 500 text variants
      - parameter: Model back after losing its Jetson
        value: about 7 min
        conditions: the spare loads the model
  - group: Tests
    rows:
      - parameter: End-to-end tests
        value: "192"
        conditions: passing on Kubernetes
      - parameter: Network-policy cases
        value: "42"
---

- I moved the framework from Docker services on a single AMD GPU to a Kubernetes (k3s) cluster of three machines: two NVIDIA Jetson AGX Orin and a third that only votes.
- On the AMD GPU I traced a memory leak to the driver and worked around it by running each GPU phase in a short-lived process.
- Requests never run inside the web process. They go to a queue in PostgreSQL, and a scheduler with one elected leader admits the work by free capacity and fairness between users.
- Language-model jobs are cut into units sized by a token estimate, so a truncated reply is split and retried instead of lost.
- Every service has two copies, one per Jetson, and PostgreSQL replicates synchronously. I tested it by unplugging a node’s network cable while the cluster was running; the database took writes again after 68 seconds and lost none it had confirmed.
- I picked Gemma 4 over Qwen after running both on the same tests, and serve it with vLLM on Ray Serve.
- The generators cover text, question answering and tabular data with language models, tabular data with CTGAN, and images with FLUX.
- I present the progress in technical meetings with the University of Turin, CINECA and the other IT4LIA partners.
