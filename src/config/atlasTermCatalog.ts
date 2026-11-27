export type AtlasTermGroupKey =
  | 'attack-reference'
  | 'subtechnique-of'
  | 'tactics'
  | 'date'
  | 'actor'
  | 'reporter'
  | 'target'
  | 'type'
  | 'maturity'
  | 'platforms'
  | 'categories'
  | 'lifecycle-phases'
  | 'case-study-type'
  | 'number-of-case-studies'
  | 'number-of-mitigations'
  | 'number-of-techniques'
  | 'entity-type'
  | 'aliases'
  | 'associated-entities'
  | 'software-type'
  | 'software-categories'
  | 'activity-purpose'

export type AtlasTermDefinition = {
  value: string
  label?: string
  description: string
}

export type AtlasTermGroup = {
  label: string
  description: string
  values: AtlasTermDefinition[]
}

export const ATLAS_TERM_CATALOG: Record<AtlasTermGroupKey, AtlasTermGroup> = {
  'attack-reference': {
    label: 'ATT&CK Reference',
    description: 'The ATT&CK object this ATLAS object was adapted from.',
    values: [],
  },
  'subtechnique-of': {
    label: 'Subtechnique Of',
    description: 'Identifies the parent technique that this subtechnique specializes.',
    values: [],
  },
  tactics: {
    label: 'Tactics',
    description: 'The tactical objective(s) that this (sub)technique helps the adversary achieve.',
    values: [],
  },
  date: {
    label: 'Date',
    description: 'The time frame for when the incident or exercise discussed occurred.',
    values: [],
  },
  actor: {
    label: 'Actor',
    description:
      'Includes entities attributed to this case study, followed by any authored actor text. Icons beside entity names indicate the activity purpose.',
    values: [],
  },
  reporter: {
    label: 'Reporter',
    description:
      'Entities that reported this incident, followed by any authored reporter text. Reporting is independent of attribution and does not imply participation in the activity.',
    values: [],
  },
  target: {
    label: 'Target',
    description: 'The victim system or organization targeted by the Actor.',
    values: [],
  },
  type: {
    label: 'Type',
    description:
      'Whether this case study describes a real-world incident or exercise under a realistic threat model and representative Target system.',
    values: [],
  },
  maturity: {
    label: 'Maturity',
    description:
      'An authored assessment of the evidence supporting a technique. It may exceed the minimum established by documented case studies and entity usage.',
    values: [
      {
        value: 'Feasible',
        description:
          'Works in research or controlled settings, but is not necessarily demonstrated in realistic operations.',
      },
      {
        value: 'Demonstrated',
        description:
          'Shows effectiveness in realistic exercises, testing, or representative deployment conditions.',
      },
      {
        value: 'Realized',
        description:
          'Observed in real-world incidents, adversarial operations, or unintended consequences involving AI-enabled systems.',
      },
    ],
  },
  platforms: {
    label: 'Platforms',
    description: 'The system an adversary is operating within.',
    values: [
      {
        value: 'Predictive AI',
        description:
          'The adversary is operating against AI components of the system that analyze data to classify, score, rank, forecast, or recommend outcomes, targeting components such as features, models, training data, inference logic, and decision thresholds.',
      },
      {
        value: 'Generative AI',
        description:
          'The adversary is operating against AI components of the system that generate new content (e.g., text, code, images, audio, video), targeting components such as prompts, model outputs, safety controls, retrieval context, and generation pipelines.',
      },
      {
        value: 'Agentic AI',
        description:
          'The adversary is operating against AI components of the system that can autonomously plan, decide, and execute multi-step actions (often with memory, tool use, and workflow orchestration), targeting aspects such as agent logic, planning loops, tool integrations, and control policies.',
      },
      {
        value: 'Cyber',
        description:
          'The adversary is operating against the software, networks, and IT infrastructure of the AI-enabled system (e.g., user endpoints, servers, identity systems, business applications, and cloud/SaaS services) rather than AI-specific components.',
      },
      {
        value: 'Hardware',
        description:
          'The adversary is operating against physical components of the AI-enabled system (e.g., processors, accelerators, memory, sensors, and other computing devices).',
      },
    ],
  },
  categories: {
    label: 'Categories',
    description:
      'Describes the broad mitigation approach used to reduce risk from adversary techniques.',
    values: [
      {
        value: 'Policy',
        description:
          'Relating to procedures and processes that govern how tools are used, maintained, and deployed.',
      },
      {
        value: 'Technical - AI',
        description:
          'Relating to AI-specific hardware, software, and technological systems implemented to mitigate threats.',
      },
      {
        value: 'Technical - Cyber',
        description:
          'Relating to cyber-specific hardware, software, and technological systems implemented to mitigate threats.',
      },
    ],
  },
  'lifecycle-phases': {
    label: 'Lifecycle Phases',
    description:
      'Identifies the phase of the AI lifecycle where a mitigation is primarily planned, implemented, or maintained',
    values: [
      {
        value: 'Business and Data Understanding',
        description: 'Defining the scope and requirements of the project and collecting data.',
      },
      {
        value: 'Data Preparation',
        description: 'Data cleaning, data augmentation, and developing a robust data pipeline.',
      },
      {
        value: 'AI Model Engineering',
        description:
          'Defining quality measures, selecting a model architecture, and training a model.',
      },
      {
        value: 'AI Model Evaluation',
        description:
          'Increasing model explainability and ensuring that the developed model complies with project needs and satisfies risk and safety constraints.',
      },
      {
        value: 'Deployment',
        description:
          'Setting up production environment and productionizing the validated ML model.',
      },
      {
        value: 'Monitoring and Maintenance',
        description:
          'Continually evaluating the deployed model to ensure it continues to fulfill quality assurance measures',
      },
    ],
  },
  'case-study-type': {
    label: 'Case Study Type',
    description:
      'Specifies whether a case study reflects a real incident or a structured exercise.',
    values: [
      {
        value: 'Incident',
        description: 'A real-world event involving adversary activity against AI-enabled systems.',
      },
      {
        value: 'Exercise',
        description:
          'A simulated or controlled scenario used to test detection, response, or resilience.',
      },
    ],
  },
  'entity-type': {
    label: 'Entity Type',
    description: 'The kind of identity represented by this entity.',
    values: [
      {
        value: 'Activity Cluster',
        description: 'A cluster of related activity tracked as one identity.',
      },
      {
        value: 'Organization',
        description: 'An organization associated with documented activity.',
      },
      { value: 'Team', description: 'A team associated with documented activity.' },
      { value: 'Individual', description: 'An individual associated with documented activity.' },
    ],
  },
  aliases: {
    label: 'Aliases',
    description: 'Alternative names for the same software implementation.',
    values: [],
  },
  'associated-entities': {
    label: 'Associated Entities',
    description:
      'Other tracking designations associated with this entity, including any qualifications about the association.',
    values: [],
  },
  'software-type': {
    label: 'Software Type',
    description: 'Whether this software is classified as malware or a tool.',
    values: [
      { value: 'Malware', description: 'Software classified as malicious.' },
      { value: 'Tool', description: 'A tool used in documented activity.' },
    ],
  },
  'software-categories': {
    label: 'Software Categories',
    description:
      'The forms of this software, independently of whether it is a tool or malware. Multiple categories may apply.',
    values: [
      { value: 'program', label: 'Program', description: 'An executable program or application.' },
      {
        value: 'library',
        label: 'Library',
        description: 'Reusable software functionality integrated into other software.',
      },
      { value: 'model', label: 'Model', description: 'An AI or machine learning model.' },
      { value: 'service', label: 'Service', description: 'Software exposed as a service.' },
      {
        value: 'ai-agent',
        label: 'AI Agent',
        description: 'An AI agent that carries out tasks or actions.',
      },
      {
        value: 'ai-agent-framework',
        label: 'AI Agent Framework',
        description: 'A framework for building or operating AI agents.',
      },
      {
        value: 'ai-agent-integration',
        label: 'AI Agent Integration',
        description: 'Software connecting AI agents to other tools or systems.',
      },
      {
        value: 'prompt-package',
        label: 'Prompt Package',
        description: 'A packaged set of prompts or instructions.',
      },
    ],
  },
  'activity-purpose': {
    label: 'Activity Purpose',
    description:
      'The purpose of the activity described by this relationship, rather than a classification of the entity.',
    values: [
      {
        value: 'Adversarial Operation',
        description: 'Activity conducted as an adversarial operation.',
      },
      { value: 'Security Evaluation', description: 'Activity conducted to evaluate security.' },
      {
        value: 'Unintended Consequence',
        description: 'Activity resulting in an unintended consequence.',
      },
    ],
  },
  'number-of-case-studies': {
    label: 'Case Studies',
    description: 'Number of Case Studies that employ this Technique.',
    values: [],
  },
  'number-of-mitigations': {
    label: 'Mitigations',
    description: 'Number of Mitigations that mitigate this Technique.',
    values: [],
  },
  'number-of-techniques': {
    label: 'Techniques Mitigated',
    description: 'Number of Techniques that this Mitigation mitigates.',
    values: [],
  },
}

export function isAtlasTermGroupKey(value: string): value is AtlasTermGroupKey {
  return Object.prototype.hasOwnProperty.call(ATLAS_TERM_CATALOG, value)
}

export function getAtlasTermLabel(group: string, value: string): string {
  if (!isAtlasTermGroupKey(group)) return value
  return ATLAS_TERM_CATALOG[group].values.find((term) => term.value === value)?.label || value
}

export function getAtlasGroupDescription(groupKey: string): string {
  if (!isAtlasTermGroupKey(groupKey)) {
    return ''
  }
  return ATLAS_TERM_CATALOG[groupKey].description
}

export function getAtlasGroupLabel(groupKey: string): string {
  if (!isAtlasTermGroupKey(groupKey)) {
    return ''
  }
  return ATLAS_TERM_CATALOG[groupKey].label
}

export function getAtlasTermValues(groupKey: AtlasTermGroupKey): string[] {
  return ATLAS_TERM_CATALOG[groupKey].values.map((entry) => entry.value)
}

export function getAtlasTermDescription(groupKey: string, value: string): string {
  if (!isAtlasTermGroupKey(groupKey)) {
    return ''
  }

  const match = ATLAS_TERM_CATALOG[groupKey].values.find((entry) => entry.value === value)
  return match ? match.description : ''
}
