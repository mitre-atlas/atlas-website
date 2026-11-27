import{H as e,O as t,Ut as n,W as r,_t as i,b as a,d as o,ht as s,i as c,m as l}from"./runtime-core.esm-bundler-GjnSkHhT.js";import{t as u}from"./PageSectionTitle-DrBl3RCx.js";var d=`---
title: Case Studies
weight: 3
---

###### Incident Date

The time frame as to when the incident or exercise discussed in the case study occurred.

###### Actor

The group that performed this operation. This could be a threat group or bad actor responsible for the incident, the researchers, AI red team, or security group that performed the demonstration.

###### Reporter

The group that identified and reported this incident or exercise. In the case of an exercise, this may be the Actor.

###### Target

The victim system or organization targeted by the Actor.

###### Type

Whether this case study describes a real-world incident or exercise under a realistic threat model and representative Target system.
`,f=`---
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
`,p=`---
title: Tactics
weight: 1
---

Tactics are tactical adversary goals during an attack. They represent the “why” of a technique: the reason for performing an action.
Tactics serve as useful contextual categories for individual techniques and cover standard notations for things adversaries do during an operation. [<sup>\\[1\\]</sup>][1]

ATLAS tactics represent new adversary goals particular to artificial intelligence systems, as well as tactics adapted from the MITRE ATT&CK<sup>&reg;</sup> Enterprise Matrix.
In those cases, ATT&amp;CK tactic definitions are expanded to include AI concepts.

[1]: https://attack.mitre.org/docs/ATTACK_Design_and_Philosophy_March_2020.pdf "MITRE ATT&CK: Design and Philosophy"
`,m=`---
title: Mitigation Terms
weight: 4
---

###### AI Lifecycle Phases

Identifies the phase of the AI lifecycle[<sup>\\[1\\]</sup>][1] where a mitigation is primarily planned, implemented, or maintained.

| Phase Name | Description  |
|---|---|
| Business and Data Understanding | Defining the scope and requirements of the project and collecting data |
| Data Preparation                | Data cleaning, data augmentation, and developing a robust data pipeline |
| AI Model Engineering            | Defining quality measures, selecting a model architecture, and training a model |
| AI Model Evaluation             | Increasing model explainability and ensuring that the developed model complies with project needs and satisfies risk and safety constraints |
| Deployment                      | Setting up production environment and productionizing the validated ML model |
| Monitoring and Maintenance      | Continually evaluating the deployed model to ensure it continues to fulfill quality assurance measures |

Mitigations are tagged with one or more lifecycle phases to help teams operating in each phase of the lifecycle to identify threats that could impact their task requirements and possible ways to mitigate those threats.

###### Categories

The broad mitigation approach used to reduce risk from adversary techniques.

- **Policy**: Relating to procedures and processes that govern how tools are used, maintained, and deployed.
- **Technical - AI**: Relating to AI-specific hardware, software, and technological systems implemented to mitigate threats.
- **Technical - Cyber**: Relating to cyber-specific hardware, software, and technological systems implemented to mitigate threats.

Mitigations are tagged with or or more categories to help identify the correct team to implement the mitigation.


[1]: https://attack.mitre.org/docs/ATTACK_Design_and_Philosophy_March_2020.pdf "MITRE ATT&CK: Design and Philosophy"
`,h=`---
title: Techniques
weight: 2
---

Techniques describe the means by which adversaries achieve tactical goals. They represent "how" an adversary achieves a tactical objective by performing an action.[<sup>\\[1\\]</sup>][1] There can be multiple techniques in an adversary uses to achieve each tactic as there are many ways to achieve tactical objectives.

For example, an adversary may gain initial access by compromising the machine learning (AI) supply chain. Techniques may also represent “what” an adversary gains by performing an action.

###### Maturity

An assessment of the evidence supporting a technique.

- **Feasible**: Works in research or controlled settings, but is not necessarily demonstrated in realistic operations.
- **Demonstrated**: Shows effectiveness in realistic exercises, testing, or representative deployment conditions.
- **Realized**: Observed in real-world incidents, adversarial operations, or unintended consequences involving AI-enabled systems.

###### Platform

The system an adversary is operating within.

- **Predictive AI**: The adversary is operating against AI components of the system that analyze data to classify, score, rank, forecast, or recommend outcomes, targeting components such as features, models, training data, inference logic, and decision thresholds.
- **Generative AI**: The is adversary operating against AI components of the system that generate new content (e.g., text, code, images, audio, video), targeting components such as prompts, model outputs, safety controls, retrieval context, and generation pipelines.
- **Agentic AI**: The adversary is operating against AI components of the system that can autonomously plan, decide, and execute multi-step actions (often with memory, tool use, and workflow orchestration), targeting aspects such as agent logic, planning loops, tool integrations, and control policies.
- **Cyber**: The adversary is operating against the software, networks, and IT infrastructure of the AI-enabled system (e.g., user endpoints, servers, identity systems, business applications, and cloud/SaaS services) rather than AI-specific components.
- **Hardware**: The adversary is operating against physical components of the AI-enabled system (e.g., processors, accelerators, memory, sensors, and other computing devices).

Techniques are tagged with one or more platforms, which can help users identify which techniques are relevant to their system.

[1]: https://attack.mitre.org/docs/ATTACK_Design_and_Philosophy_March_2020.pdf "MITRE ATT&CK: Design and Philosophy"
`,g={class:`text-h5 mt-10 mb-5`},_=[`innerHTML`],v={__name:`GlossaryView`,setup(v){let y=i(`ATLAS Glossary`),b=t(`markdownit`),x=s([]);return Object.values(Object.assign({"/public/content/glossary-files/case-study-terms.md":d,"/public/content/glossary-files/entities-and-software.md":f,"/public/content/glossary-files/general.md":p,"/public/content/glossary-files/mitigation-terms.md":m,"/public/content/glossary-files/technique-terms.md":h})).map(e=>{let t={},n=b.render(e,t),r={frontmatter:t.frontmatter,content:n};x.push(r)}),x.sort((e,t)=>`weight`in e.frontmatter&&`weight`in t.frontmatter?e.frontmatter.weight-t.frontmatter.weight:`title`in e.frontmatter&&`title`in t.frontmatter?e.frontmatter.title.localeCompare(t.frontmatter.title):e-t),(t,i)=>(e(),l(`div`,null,[a(u,{pageTitle:y.value},null,8,[`pageTitle`]),(e(!0),l(c,null,r(x,(t,r)=>(e(),l(`div`,{key:r},[o(`div`,g,n(t.frontmatter.title),1),o(`div`,{innerHTML:t.content},null,8,_)]))),128))]))}};export{v as default};