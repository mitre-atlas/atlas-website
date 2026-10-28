---
title: Entities and Software
weight: 5
---

###### Entity

An identity representing an actor or reporter associated with activity documented in ATLAS.

###### Entity Type

The kind of identity represented by an Entity. Possible values are:

- **Activity Cluster:** An adversary activity cluster tracked by a common name in the security community, following [MITRE ATT&CK’s definition](https://attack.mitre.org/groups/).
- **Organization:** An institution or organized body, such as a company, university, or government agency, associated with documented activity.
- **Team:** A group of people working together, such as a research group or AI red team, associated with documented activity.
- **Individual:** A person associated with documented activity.

###### Activity Purpose

The intended purpose or unintended outcome of activity captured by a Case Study-to-Entity attribution or Entity-to-Technique usage relationship. Possible values are:

- **Adversarial Operation:** Actions intended to compromise systems, abuse AI capabilities, or achieve other malicious objectives.
- **Security Evaluation:** Actions taken to identify vulnerabilities, test defenses, or demonstrate threats through research and realistic exercises.
- **Unintended Consequence:** Harmful behavior or outcomes arising without an intended attack, such as an AI agent exceeding its assigned scope or permissions.

Activity Purpose applies to individual relationships rather than classifying the Entity itself. An Entity may be associated with multiple purposes across its documented activity.

###### Associated Entities

Related tracking designations associated with an Entity. Each name may include a description explaining or qualifying the association. These designations may overlap without representing exactly the same activity; they are not automatically interchangeable aliases or links to other ATLAS objects.

###### Software

A record describing malware or a tool used in activity documented in ATLAS.

###### Software Type

The classification of a Software record. Possible values are:

- **Malware:** Software designed for malicious purposes.
- **Tool:** A capability used in documented activity, including legitimate software that can be used in attacks or security evaluations.

###### Software Categories

The forms of a Software capability, independently of its classification as Malware or Tool. A Software record may have multiple categories:

- **Program:** An executable program or application.
- **Library:** Reusable software functionality integrated into other software.
- **Model:** An AI or machine learning model.
- **Service:** Software exposed as a service.
- **AI Agent:** Software that carries out tasks or actions as an AI agent.
- **AI Agent Framework:** Software for building or operating AI agents.
- **AI Agent Integration:** Software connecting AI agents to other tools or systems.
- **Prompt Package:** A packaged set of prompts or instructions.

###### Aliases

Alternative names for the same Software implementation.

###### Relationships

Direct associations connecting Entities and Software to other ATLAS objects:

- **Attributed To:** Connects a Case Study to an Entity to which the documented activity is attributed. Includes Activity Purpose.
- **Reported By:** Connects an Incident Case Study to an Entity that reported it. Reporting does not imply participation in, or attribution of, the activity.
- **Uses:** Connects an Entity to a Technique or Software it uses, or a Case Study to Software used in the documented activity. Entity-to-Technique relationships include Activity Purpose. Case Study-to-Software relationships are independent of actor attribution.
- **Implements:** Connects Software to a Technique it implements.

Relationships may include a **Description** explaining the specific activity or use. Indirect connections do not establish additional direct relationships; for example, Software used in a Case Study is not automatically attributed to every Entity associated with that Case Study.
