---
title: A synthetic data generation framework for IT4LIA
org: IT4LIA AI Factory, Sapienza University of Rome
role: Student Researcher
period: Mar 2026 – present
supervisor: Prof. Francesco Leotta
summary: "Research teams need large, realistic datasets that often can’t be collected or shared. I design and build the framework that generates them on demand behind a single API: text, question–answer pairs, tabular data and images."
status: "The code will be released as open source under the IT4LIA organisation on GitHub, planned for December 2026."
diagram: true
tags: [Python, Flask, React, PostgreSQL, Kubernetes, Ray, vLLM, Keycloak, Garage, CTGAN, FLUX]
order: 1
---

- **From one GPU to a cluster.** The framework started as Docker services on a single AMD GPU. I moved it to a three-node Kubernetes (k3s) cluster: two NVIDIA Jetson AGX Orin and a third machine that only votes.
- **A job queue with a scheduler.** Requests never run inside the web process. A scheduler with a single elected leader admits work by capacity and fairness between users. Language-model jobs are split into units sized by token estimates, so a truncated reply is split and retried instead of lost.
- **Built to survive a failure.** Two copies of every service, one per Jetson, and PostgreSQL with synchronous replication. I tested it by unplugging a node: the database accepted writes again after about a minute, with no confirmed write lost.
- **Model serving, measured.** Gemma 4 on vLLM with Ray Serve, chosen after a side-by-side comparison with Qwen. Load-tested up to 128 concurrent requests without errors.
- **Generation pipelines.** Text, question answering and tabular data with language models; tabular data with CTGAN; images with FLUX. On the AMD GPU I isolated a driver-level memory leak and worked around it by running GPU phases in short-lived processes.
- **Tested end to end.** 192 end-to-end tests and a 42-case network-policy matrix, passing on Kubernetes.
- **Teamwork.** Technical meetings and briefings with the University of Turin, CINECA and the other IT4LIA partners.
