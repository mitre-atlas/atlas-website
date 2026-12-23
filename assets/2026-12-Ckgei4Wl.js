var e=`#### December 2026

The ATLAS knowledge base is built from community contributions. We want to acknowledge:
- The members of the [Center for Threat-Informed Defense](https://ctid.mitre.org/) (CTID) [Secure AI](https://ctid.mitre.org/projects/secure-ai/) project for feedback on this release.

##### Website v5.7.0

- Updated ATLAS data to version 2026.12

##### Data v2026.12

This version of ATLAS data contains 1 matrix, 17 tactics, 141 techniques, 99 sub-techniques, 44 mitigations, 85 case studies, 50 entities, and 41 software records.

###### Tactics

- Added new tactics

  - [Defense Impairment](/tactics/AML.TA0016)

- Updated existing tactics

  - [Stealth](/tactics/AML.TA0007)
    - Previously "Defense Evasion"

###### Techniques

- Added new techniques

  - [LLM Jailbreak: Prompting](/techniques/AML.T0054.000)
  - [LLM Jailbreak: Model Modification](/techniques/AML.T0054.001)
  - [Tamper with AI Agent Monitoring](/techniques/AML.T0154)
  - [Exploitation for Defense Impairment](/techniques/AML.T0155)
  - [AI-Driven UI Automation](/techniques/AML.T0156)
  - [AI Agent Activation](/techniques/AML.T0157)
    - Previously "Prompt Injection: Triggered"

- Updated existing techniques

  - [Acquire Infrastructure: AI Service Proxies](/techniques/AML.T0008.005)
  - [Craft Adversarial Data](/techniques/AML.T0043)
  - [Craft Adversarial Data: Gradient-Based Optimization](/techniques/AML.T0043.000)
    - Previously "Craft Adversarial Data: White-Box Optimization"
  - [Craft Adversarial Data: Query-Based Optimization](/techniques/AML.T0043.001)
    - Previously "Craft Adversarial Data: Black-Box Optimization"
  - [Craft Adversarial Data: Transfer-Based Crafting](/techniques/AML.T0043.002)
    - Previously "Craft Adversarial Data: Black-Box Transfer"
  - [Craft Adversarial Data: Heuristic-Based Modification](/techniques/AML.T0043.003)
    - Previously "Craft Adversarial Data: Manual Modification"
  - [Craft Adversarial Data: Craft Backdoor-Trigger Inputs](/techniques/AML.T0043.004)
    - Previously "Craft Adversarial Data: Insert Backdoor Trigger"
  - [LLM Prompt Injection](/techniques/AML.T0051)
  - [LLM Prompt Injection: Direct](/techniques/AML.T0051.000)
  - [LLM Prompt Injection: Indirect](/techniques/AML.T0051.001)
  - [LLM Jailbreak](/techniques/AML.T0054)
  - [LLM Response Components Manipulation: Action Reporting](/techniques/AML.T0067.002)
    - Previously "LLM Response Components Manipulation: Action Summaries"
  - [LLM Response Components Manipulation: Recommended Actions](/techniques/AML.T0067.003)
  - [Escape to Host](/techniques/AML.T0105)
  - [Exploitation for Stealth](/techniques/AML.T0107)
    - Previously "Exploitation for Defense Evasion"
  - [AI Agent](/techniques/AML.T0108)
  - [Obfuscated Files or Information](/techniques/AML.T0123)
  - [Triggers in Multimodal Inputs](/techniques/AML.T0129)
  - [Indicator Removal](/techniques/AML.T0138)

- Updated technique platforms

  - [Active Scanning: Enumerate Hosted AI Resources](/techniques/AML.T0006.000)
  - [Active Scanning: Query Platform Metadata APIs](/techniques/AML.T0006.001)
  - [Active Scanning: Scan for Exposed AI Infrastructure](/techniques/AML.T0006.002)
  - [Acquire Infrastructure](/techniques/AML.T0008)
  - [Acquire Infrastructure: Physical Countermeasures](/techniques/AML.T0008.003)
  - [Obtain Capabilities](/techniques/AML.T0016)
  - [Obtain Capabilities: Adversarial AI Attack Implementations](/techniques/AML.T0016.000)
  - [Obtain Capabilities: Agentic AI](/techniques/AML.T0016.004)
  - [Develop Capabilities: AI Agent Tools](/techniques/AML.T0017.002)
  - [Manipulate AI Model Artifact: Modify AI Model Input/Output Processing](/techniques/AML.T0018.003)
  - [Use Alternate Authentication Material: Web Session Cookie](/techniques/AML.T0091.001)
  - [Autonomous AI Agent Communication: Direct Agent Communication](/techniques/AML.T0118.001)
  - [Compromise Accounts](/techniques/AML.T0139)
  - [Centralized AI Service Request Routing](/techniques/AML.T0140)

- Updated technique-to-tactic relationships

  - [LLM Jailbreak](/techniques/AML.T0054)
    - Moved from Defense Evasion and Privilege Escalation to Defense Impairment
  - [Corrupt AI Model Files to Impair Scanning](/techniques/AML.T0076)
    - Moved from Defense Evasion to Defense Impairment
  - [Modify AI Agent Configuration](/techniques/AML.T0081)
    - Moved from Defense Evasion to Defense Impairment
  - [Delay Execution of LLM Instructions](/techniques/AML.T0094)
    - Moved from Defense Evasion to Defense Impairment

###### Mitigations

- Updated existing mitigations

  - [Segmentation of AI Agent Components](/mitigations/AML.M0032)

###### Entities

- Updated existing entities

  - [Embrace the Red](/entities/AML.E0007)
  - [Zenity](/entities/AML.E0010)
  - [OpenAI](/entities/AML.E0036)
  - [Sonatype](/entities/AML.E0044)
  - [JFrog Security Research Team](/entities/AML.E0045)

###### Software

- Added new software

  - [PROMPTFLUX](/software/AML.S0039)
  - [PromptSpy](/software/AML.S0040)
`;export{e as t};