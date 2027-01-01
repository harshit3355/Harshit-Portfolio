/* All site content lives in this file. The pages in src/pages render it. */

// Theme colours live in src/App.scss (CSS variables for the dark and light themes).

// Summary shown in the header card and on the About page

const greeting = {
  username: "Harshit Nagila",
  // One line above the summary on the About page
  speciality:
    "Azure and AWS platforms built in Terraform, and Kubernetes tools for safer releases.",
  subTitle:
    "I've built and run cloud platforms on Azure and AWS for 3 years. As the sole DevOps engineer in its initial phases, I took ciATHENA, an agentic AI analytics platform for life-sciences clients, from first environment to launch, with Azure OpenAI and AWS Bedrock in production. Outside work I build Kubernetes tools with published benchmarks and contribute fixes upstream.",
  // Facts for the header card and the meta column on the About page
  role: "DevOps & Cloud Infrastructure Engineer",
  location: "Gurugram, India",
  experience: "3 years",
  // Photos: square avatar for the header card, 4:5 portrait for the About page
  avatar: require("./assets/images/harshit-nagila-avatar.webp"),
  portrait: require("./assets/images/harshit-nagila-portrait.webp"),
  showResumeButton: true, // Set false to hide the "Download CV" buttons
  // The "Download CV" buttons download this bundled PDF under this file name
  resumeFile: require("./assets/resume.pdf"),
  resumeFileName: "Harshit-Nagila-Resume.pdf",
  displayGreeting: true // Set false to hide this section, defaults to true
};

// Social Media Links

const socialMediaLinks = {
  github: "https://github.com/harshit3355",
  linkedin: "https://www.linkedin.com/in/harshit555/",
  gmail: "harshitnagila3355@gmail.com",
  medium: "https://medium.com/@harshitnagila555",
  // Cross-posts of the Medium articles: linked on the Writing page
  devto: "https://dev.to/harshit3355",
  hashnode: "https://harshitnagila.hashnode.dev",
  // Coding practice: a separate block on the Contact page, not in the header
  leetcode: "https://leetcode.com/u/Harshit_5555/",
  hackerrank: "https://www.hackerrank.com/profile/Harshit555",
  codechef: "https://www.codechef.com/users/harshit555",
  // Not shown on the pages; listed only in the structured data (sameAs)
  stackoverflow: "https://stackoverflow.com/users/23177952/harshit-nagila",
  // Icons and display order: src/components/SocialLinks
  display: true // Set true to display this section, defaults to false
};

// Skills Section

// "Areas of work" on Resume › Skills: one row per area, with a line icon
// (cloud, network, layers, branch, shield, cpu, activity, cap).
const skillsSection = {
  title: "Areas of work",
  subTitle:
    "DEVOPS & CLOUD INFRASTRUCTURE ENGINEER · AZURE · AWS · TERRAFORM · DEVSECOPS · AI PLATFORM INFRASTRUCTURE",
  areas: [
    {
      title: "Cloud platforms",
      tag: "Cloud",
      icon: "cloud",
      points: [
        "Taking platforms from first environment to go-live: led ciATHENA's launch as sole DevOps engineer, 29 container apps across dev, QA and prod on Azure Container Apps"
      ]
    },
    {
      title: "Networking & edge",
      tag: "Network",
      icon: "network",
      points: [
        "Designing edge and networking: Azure Front Door + WAF serving 10,000+ requests/day, API Management, hub-and-spoke VNets with peering, NSGs and DNS zones"
      ]
    },
    {
      title: "Infrastructure as code",
      tag: "IaC",
      icon: "layers",
      points: [
        "Codifying everything in Terraform: reusable modules provisioning 85+ resources per environment, so any stage can be rebuilt from code"
      ]
    },
    {
      title: "CI/CD & releases",
      tag: "Delivery",
      icon: "branch",
      points: [
        "Building release pipelines in GitHub Actions and Azure DevOps: auto-deploy to dev, approval gates before QA and prod, 20+ apps shipped"
      ]
    },
    {
      title: "DevSecOps & compliance",
      tag: "Security",
      icon: "shield",
      points: [
        "Shifting security left: GitHub OIDC instead of static keys, SHA-pinned actions, BuildKit secrets, and Trivy, SonarQube, Gitleaks, Bandit and Safety in every pipeline",
        "Owning identity and compliance: Microsoft Entra ID SSO (SAML) for apps and GitHub Enterprise, ISO 27001 evidence and SOC 2 preparation"
      ]
    },
    {
      title: "AI platform hosting",
      tag: "AI platform",
      icon: "cpu",
      points: [
        "Hosting AI workloads: agent services on Azure OpenAI and AWS Bedrock, autoscaled on Container Apps and ECS Fargate, credentials per stage in Key Vault"
      ]
    },
    {
      title: "Observability",
      tag: "SRE",
      icon: "activity",
      points: [
        "Keeping production healthy: Azure Managed Grafana, Log Analytics, CloudWatch and CloudTrail, with revision-based rollback when a release fails"
      ]
    },
    {
      title: "Community",
      tag: "Teaching",
      icon: "cap",
      points: [
        "Sharing what I know: as GDSC Cloud Lead, taught 500+ students cloud through hands-on workshops"
      ]
    }
  ],

  // Tool chips on the Resume page (Skills tab)
  softwareSkills: [
    {skillName: "Azure"},
    {skillName: "AWS"},
    {skillName: "Terraform"},
    {skillName: "Docker"},
    {skillName: "Kubernetes"},
    {skillName: "Ansible"},
    {skillName: "GitHub Actions"},
    {skillName: "Azure DevOps"},
    {skillName: "Jenkins"},
    {skillName: "Git"},
    {skillName: "Linux"},
    {skillName: "Bash"},
    {skillName: "Python"},
    {skillName: "Java"},
    {skillName: "Node.js"},
    {skillName: "Nginx"},
    {skillName: "Networking"},
    {skillName: "DevSecOps"},
    {skillName: "Key Vault"},
    {skillName: "Grafana"},
    {skillName: "Databases"},
    {skillName: "LLM Hosting"}
  ],
  display: true // Set false to hide this section, defaults to true
};

// Education Section

const educationInfo = {
  display: true, // Set false to hide this section, defaults to true
  schools: [
    {
      schoolName: "Manipal University Jaipur",
      logo: require("./assets/images/manipal-university-jaipur-logo.png"),
      subHeader: "Master of Computer Applications (part-time)",
      duration: "Jul 2024 – Jul 2026",
      desc: "CGPA 8.84"
    },
    {
      schoolName: "Chandigarh University",
      logo: require("./assets/images/Cu.png"),
      subHeader: "Bachelor in Computer Applications",
      duration: "Jul 2021 – Jul 2024",
      desc: "CGPA 8.53"
    }
  ]
};

// Proficiency bars on the Resume page (Skills tab)

const techStack = {
  viewSkillBars: false, // Self-rated bars are off; the Skills tab shows the tool chips
  experience: [
    {
      Stack: "Cloud Platforms (Azure & AWS)", //Insert stack or technology you have experience in
      progressPercentage: "85%" //Insert relative proficiency in percentage
    },
    {
      Stack: "Infrastructure as Code (Terraform, modular multi-environment)",
      progressPercentage: "80%"
    },
    {
      Stack: "CI/CD & Automation (GitHub Actions, Azure DevOps, Jenkins)",
      progressPercentage: "75%"
    },
    {
      Stack: "DevSecOps (Trivy, SonarQube, Gitleaks, Bandit, GitHub OIDC)",
      progressPercentage: "75%"
    },
    {
      Stack: "Networking & Edge (Front Door, WAF, APIM, VNets, peering)",
      progressPercentage: "75%"
    },
    {
      Stack: "Containers & Orchestration (Docker, Kubernetes, ECS)",
      progressPercentage: "70%"
    },
    {
      Stack: "AI Platform Hosting (Azure OpenAI, AWS Bedrock, Key Vault)",
      progressPercentage: "70%"
    },
    {
      Stack: "Linux & Configuration (Ansible, Nginx)",
      progressPercentage: "70%"
    },
    {
      Stack: "Monitoring & Observability (Grafana, Log Analytics, CloudWatch)",
      progressPercentage: "65%"
    },
    {
      Stack: "Identity & Compliance (Entra ID SSO/SAML, ISO 27001, SOC 2)",
      progressPercentage: "65%"
    },
    {
      Stack: "Programming & Scripting (Python, Bash, SQL, Java)",
      progressPercentage: "60%"
    },
    {
      Stack: "Databases (PostgreSQL, Azure SQL, Cosmos DB, Redis)",
      progressPercentage: "60%"
    }
  ]
};

// Work experience section

const workExperiences = {
  display: true, //Set it to true to show workExperiences Section
  experience: [
    {
      role: "Associate DevOps Engineer",
      company: "CustomerInsights.AI",
      companylogo: require("./assets/images/CI_AI_asset.png"),
      date: "Aug 2024 – Present",
      tech: [
        "Azure Container Apps",
        "Azure Front Door",
        "API Management",
        "Terraform",
        "GitHub Actions",
        "Azure DevOps",
        "Docker",
        "Trivy",
        "Key Vault",
        "Azure OpenAI",
        "AWS Bedrock",
        "ECS Fargate",
        "Grafana",
        "Entra ID",
        "CodeQL",
        "OWASP ZAP",
        "PostgreSQL",
        "Logic Apps"
      ],
      // Facts only: no internal names, customer details or unmeasured gains.
      descBullets: [
        "Led the end-to-end build-out and go-live of ciATHENA, an agentic AI analytics application for life-sciences clients, as the sole DevOps engineer during the initial phases.",
        "Fronted ciATHENA with Azure Front Door and Azure WAF, routing web and WebSocket traffic straight to the app for 10,000+ requests per day from 250+ distinct users (Front Door metrics); exposed backend APIs via Azure API Management and piloted Azure Application Gateway in a proof of concept.",
        "Stood up 3 environments (development, QA and production) on Azure Container Apps hosting 29 container apps, including 2 ciATHENA versions and supporting tools, with development and QA scale rules that start frontends in about 10 seconds while backends stay always-on; contributed AWS deployment work on a separate Amazon ECS Fargate stack.",
        "Authored reusable Terraform modules provisioning 85+ resources per environment, so each of the 3 environments can be recreated consistently from code rather than configured by hand.",
        "Deployed 20+ side applications built in Node.js, Python and React to production on Azure App Service, alongside Logic Apps and Container Apps jobs, provisioning their infrastructure and CI/CD through GitHub Actions.",
        "Designed a 3-stage release flow in GitHub Actions and Azure DevOps, with automatic deployment to development and approval gates before QA and production, and hardened its supply chain with GitHub OIDC instead of static keys, BuildKit secrets and SHA-pinned actions.",
        "Standardized builds and security checks for every application shipped so far, ciATHENA included: Docker multi-stage builds and Docker Compose, with Trivy, SonarQube, Gitleaks, Bandit, Flake8 and Safety in the pipelines.",
        "Tightened repository governance on GitHub: branch protection with required reviews and no direct pushes to deployment branches, plus CodeQL code scanning through GitHub Advanced Security; ran OWASP ZAP DAST scans against the web apps and triaged the findings with the developers, separating real issues from false positives.",
        "MLOps enablement: integrated the agent services with managed LLM APIs (Azure OpenAI, AWS Bedrock) and deployed them on Azure Container Apps and ECS Fargate with autoscaling rules and per-stage API credentials in Azure Key Vault.",
        "Monitored production and resolved incidents with Azure Managed Grafana, Azure Log Analytics, AWS CloudWatch and CloudTrail, backed by automatic revision-based rollback in Azure Container Apps that keeps the last healthy revision serving traffic when a release fails.",
        "Ran the database backup-and-restore test for business continuity: restored a backup into a recovery environment, re-pointed the app's secrets in Azure Key Vault, restarted the container apps and verified the application end to end; it passed, and the evidence went on record for audit.",
        "Investigated a long-running PostgreSQL job that blocked a data pipeline: diagnosed missing planner statistics and lock waits as the likely cause, and wrote the root-cause analysis with recommendations on statistics, query safeguards and database monitoring.",
        "Cut idle spend and kept VMs patched: scheduled weekend shutdown and start-up of the development VMs with Azure Logic Apps, right-sized a PostgreSQL server and an App Service plan, and audited VM patch compliance with Azure Update Manager and Resource Graph, separating real pending patches from stale records of a deleted VM.",
        "Set up a dedicated Azure environment for a client deployment (app configuration, secrets, database) and migrated its Blob Storage between private containers, verified by object count, size and checksum.",
        "Enabled Microsoft Entra ID SSO for both ciATHENA and GitHub Enterprise (SAML); compiled ISO 27001 evidence and contributed to SOC 2 preparation."
      ]
    },
    {
      role: "DevOps Engineer Intern",
      company: "Pearl Thoughts",
      companylogo: require("./assets/images/pearl_1.avif"),
      date: "Jul 2024",
      tech: [
        "Azure",
        "VNet peering",
        "Route tables",
        "NSGs",
        "DNS zones",
        "Log Analytics"
      ],
      descBullets: [
        "Engineered a multi-region Azure hub-and-spoke network: VNets, VNet peering, route tables with route propagation, network security groups, DNS zones and resource groups.",
        "Provisioned virtual machines, enabled Log Analytics workspaces and VNet flow logs, and applied consistent tags throughout the Azure estate."
      ]
    },
    {
      role: "Cloud Lead",
      company: "GDSC CU",
      companylogo: require("./assets/images/GDSC.png"),
      date: "Sep 2023 – Mar 2025",
      descBullets: [
        "Taught 500+ students cloud through hands-on workshops on several cloud providers.",
        "Organized Hack-O-Octo, a 36-hour offline hackathon."
      ]
    },
    {
      role: "Earlier roles",
      company: "Skill India Digital Hub · Siyaraa Evolutions",
      date: "Apr 2023 – Dec 2023",
      descBullets: [
        "Java Programmer, Siyaraa Evolutions (Jun 2023): packaged Java programs and published artifacts to Nexus, with CI on GitHub Actions and CircleCI and SonarQube analysis; released small apps to AWS Elastic Beanstalk and Azure.",
        "Associate Data Entry Engineer, Skill India Digital Hub (Apr 2023 – Dec 2023): analyzed data entry workflows and removed redundant steps."
      ]
    },
    {
      role: "ETL Developer",
      company: "iNeuron.ai",
      companylogo: require("./assets/images/ineuron-ai.jpg"),
      date: "Jul 2022 – Sep 2022",
      tech: [
        "S3",
        "Lambda",
        "EventBridge",
        "CloudWatch",
        "SNS",
        "Macie",
        "IAM"
      ],
      descBullets: [
        "Collaborated with the team on an event-driven AWS pipeline linking 5 components: S3 uploads triggered Lambda validation, EventBridge routed events, CloudWatch logged and alarmed, and SNS alerted the team.",
        "Activated Amazon Macie and configured IAM access roles for the workflow."
      ]
    }
  ]
};

// Projects
//   kind: "tool"      → DevOps tools at the top of the Projects page, each
//                       with its own page at /projects/<repo>/
//         "prototype" → research prototype on a synthetic or simulated setup
//         "lab"       → hands-on lab or reference build
//   tags: topics for the filter chips, taken from each project's stack text
//   tagline: one sentence on the tool cards
//   limits: the README's limits in one sentence, shown in full on every card
//   hue, emoji (tools): the card's colour (--hue-<name> in App.scss) and the
//                       emoji its infographic uses
//   compare / score (tools): the card's comparison table (CompareBars); only
//                       numbers already in the tool's description or image
//   verify (released tools): release assets (from `gh release view`), the
//                       commands to check and install, the CI line, docs link
//   license: shown in the card badge ("Apache-2.0", "All rights reserved", "MIT")
//   seoTitle, seoDescription: the tool page's title and description

const github = repo => [
  {name: "View on GitHub", url: `https://github.com/harshit3355/${repo}`}
];

// Code published for reading only (all rights reserved): link the source, never "install" or "use".
const source = repo => [
  {name: "Source on GitHub", url: `https://github.com/harshit3355/${repo}`}
];

const writeUp = url => ({name: "Write-up", url});

const bigProjects = {
  title: "Projects",
  subtitle: "INFRASTRUCTURE I HAVE BUILT IN THE OPEN",
  filters: ["Kubernetes", "Reliability", "Security", "IaC", "AWS", "Azure"],
  toolsTitle: "DevOps tools",
  othersTitle: "Prototypes and labs",
  kindLabels: {prototype: "Research prototype", lab: "Lab project"},
  projects: [
    {
      projectName: "rollouts-plugin-metric-sequential",
      kind: "tool",
      hue: "orange",
      emoji: "🐤",
      compare: {
        metric: "Worst false-rollback rate, healthy canaries",
        better: "lower",
        rows: [
          {label: "This plugin", value: 1.7, display: "1.7%", ours: true},
          {
            label: "z-test checked every interval",
            value: 30.6,
            display: "30.6%"
          },
          {label: "2x threshold rule", value: 99.2, display: "99.2%"}
        ]
      },
      verify: {
        assets: [
          "rollouts-plugin-metric-sequential-linux-amd64",
          "rollouts-plugin-metric-sequential-linux-arm64",
          "SHA256SUMS"
        ],
        commands: [
          "gh attestation verify rollouts-plugin-metric-sequential-linux-amd64 --repo harshit3355/rollouts-plugin-metric-sequential"
        ],
        ci: "kind end-to-end test in CI with the real Argo Rollouts v1.10.2 controller",
        docs: "https://github.com/harshit3355/rollouts-plugin-metric-sequential#quick-start"
      },
      tagline: "Anytime-valid canary analysis for Argo Rollouts.",
      license: "Apache-2.0",
      limits:
        "The benchmark traffic is simulated; the kind run shows it works with the real controller, not its detection rate in production.",
      seoTitle: "Argo Rollouts sequential-test metric plugin | Harshit Nagila",
      seoDescription:
        "Argo Rollouts metric plugin running an anytime-valid sequential test on Prometheus error counts: 1.7% worst false rollbacks vs 30.6% for a z-test.",
      headline: "1.7% false rollbacks vs 30.6% (z-test)",
      tags: ["Kubernetes", "Reliability"],
      image: require("./assets/images/tool-rollouts-plugin-metric-sequential.webp"),
      imageAlt:
        "rollouts-plugin-metric-sequential infographic: worst false-rollback rate 1.7% for the sequential test, against 30.6% for a z-test checked every interval and 99.2% for a 2x threshold rule",
      projectDesc:
        "Go · Argo Rollouts · Prometheus · kind. An Argo Rollouts metric plugin that aborts a canary only when Prometheus error counts show a real regression, using an anytime-valid sequential test that stays valid however often Argo checks it. In a simulated benchmark, the worst false-rollback rate was 1.7%, against 30.6% for a z-test checked every interval; a 2x regression is caught in about 7 intervals. A kind end-to-end test in CI runs it inside the real Argo Rollouts v1.10.2 controller. Apache-2.0, v0.1.0 released with SHA-256 sums and SLSA build provenance.",
      footerLink: [
        ...github("rollouts-plugin-metric-sequential"),
        {
          name: "Release v0.1.0",
          url: "https://github.com/harshit3355/rollouts-plugin-metric-sequential/releases/tag/v0.1.0"
        },
        {
          name: "Write-up",
          url: "https://medium.com/@harshitnagila555/your-canary-analysis-checks-every-minute-its-statistics-assume-you-check-once-c747072e73b3"
        }
      ]
    },
    {
      projectName: "vpa-recommender-oom-budget",
      kind: "tool",
      hue: "teal",
      emoji: "🧮",
      compare: {
        metric: "OOM kills per container-day: budget asked vs measured",
        rows: [
          {label: "Budget asked", value: 0.01, display: "0.01"},
          {label: "Measured", value: 0.0101, display: "0.0101", ours: true}
        ]
      },
      verify: {
        assets: [
          "vpa-recommender-oom-budget-linux-amd64",
          "vpa-recommender-oom-budget-linux-arm64",
          "SHA256SUMS",
          "IMAGE"
        ],
        commands: [
          "gh attestation verify vpa-recommender-oom-budget-linux-amd64 --repo harshit3355/vpa-recommender-oom-budget",
          "kubectl apply -f deploy/recommender.yaml"
        ],
        ci: "kind end-to-end test in CI with the real VPA 1.8.1 updater, admission controller and default recommender",
        docs: "https://github.com/harshit3355/vpa-recommender-oom-budget#install"
      },
      tagline:
        "VPA recommender that sizes container memory for an OOM-kill budget.",
      license: "Apache-2.0",
      limits:
        "It saves no memory against VPA at the same OOM rate, and it sizes memory only.",
      seoTitle: "VPA recommender with an OOM-kill budget | Harshit Nagila",
      seoDescription:
        "Alternative VPA recommender: set an OOM-kill budget and it sizes container memory to meet it. Asked 0.01 OOM kills per container-day, got 0.0101.",
      headline:
        "Met its OOM-kill budget: asked 0.01 per container-day, got 0.0101",
      tags: ["Kubernetes", "Reliability"],
      image: require("./assets/images/tool-vpa-recommender-oom-budget.webp"),
      imageAlt:
        "vpa-recommender-oom-budget infographic: OOM kills per container-day asked against got, from 0.1 down to 0.001",
      projectDesc:
        "Go · Vertical Pod Autoscaler · Prometheus · kind. An alternative VPA recommender: you set an OOM-kill budget and it sizes each container's memory to meet it. On 3,179 held-out tasks from Google's public Borg trace, asked for 0.01 OOM kills per container-day and got 0.0101; asked 0.003, got 0.0030. Apache-2.0, v0.1.0 released with binaries, a container image and SLSA build provenance.",
      footerLink: [
        ...github("vpa-recommender-oom-budget"),
        {
          name: "Release v0.1.0",
          url: "https://github.com/harshit3355/vpa-recommender-oom-budget/releases/tag/v0.1.0"
        },
        writeUp(
          "https://medium.com/@harshitnagila555/ask-for-0-01-oom-kills-a-day-get-0-0101-a-vpa-recommender-b00cf9451067"
        )
      ]
    },
    {
      projectName: "kql-cutover",
      kind: "tool",
      hue: "pink",
      emoji: "🔁",
      compare: {
        metric: "Wrong rewrites in 956 public queries",
        better: "lower",
        rows: [
          {label: "kql-cutover", value: 1, display: "1", ours: true},
          {
            label: "Migration guide as find-and-replace",
            value: 163,
            display: "163"
          },
          {label: "Naive sed", value: 32, display: "32"}
        ]
      },
      tagline:
        "Moves KQL off the legacy Azure Container Apps log tables and proves each rewrite.",
      license: "All rights reserved",
      limits:
        "Rewrites are proven equal on synthetic rows on the local emulator, not on a live Log Analytics workspace.",
      seoTitle: "Migrate KQL off ContainerAppConsoleLogs_CL | Harshit Nagila",
      seoDescription:
        "Moves KQL alert rules, workbooks and saved searches off the legacy Azure Container Apps log tables, checked row by row. 1 wrong rewrite in 956 queries vs 163.",
      headline: "1 wrong rewrite in 956 queries vs 163 (find-and-replace)",
      tags: ["Azure", "IaC"],
      image: require("./assets/images/tool-kql-cutover.webp"),
      imageAlt:
        "kql-cutover infographic: wrong rewrites in 956 public queries, 163 for the migration guide as find-and-replace, 32 for a naive sed, 1 for kql-cutover",
      projectDesc:
        "C# · Kusto.Language · Azure Monitor · Terraform / Bicep. Moves KQL alert rules, workbooks and saved searches off the legacy Azure Container Apps log tables, rewriting each query on Kusto's semantic model and proving it row by row on the local Kusto emulator. On 956 public queries: 1 wrong rewrite (a tie in arg_max, checked by hand), against 163 for the migration guide applied as find-and-replace and 32 for a naive sed; 212 refused with the reason.",
      footerLink: [
        ...source("kql-cutover"),
        writeUp(
          "https://medium.com/@harshitnagila555/163-broken-vs-1-moving-kql-off-legacy-container-apps-tables-08ba9b70ccc6"
        )
      ]
    },
    {
      projectName: "privatelink-dns-lint",
      kind: "tool",
      hue: "teal",
      emoji: "🔌",
      score: {
        value: 151,
        of: 623,
        label: "Fully checked public endpoints broken as written"
      },
      tagline:
        "Checks that Azure private endpoints in Terraform and Bicep resolve privately, and proves it with CoreDNS.",
      license: "All rights reserved",
      limits:
        "A static check of public Terraform and Bicep read from source, proved in CoreDNS on 127.0.0.1, not on live Azure; 3,343 of 4,205 endpoints come back can't tell, mostly modules whose inputs are set elsewhere.",
      seoTitle: "Lint Azure Private Endpoint DNS | Harshit Nagila",
      seoDescription:
        "Checks that Azure private endpoints in Terraform and Bicep resolve privately before deploy, proved in CoreDNS. 151 of 623 public endpoints were broken.",
      headline:
        "151 of 623 public endpoints broken as written; all 754 names private with the fix",
      tags: ["Azure", "IaC"],
      image: require("./assets/images/tool-privatelink-dns-lint.webp"),
      imageAlt:
        "privatelink-dns-lint infographic: 151 of 623 fully checked public private endpoints broken as written, in 85 repos; of 754 names looked up in CoreDNS, 580 private, 149 public address and 25 NXDOMAIN as written, all 754 private with the fix",
      projectDesc:
        "Go · Terraform / Bicep · CoreDNS · Azure Private Link. Checks before deploy that each Azure private endpoint resolves to its private IP: the right private DNS zone from Microsoft's 93-row table, linked to the network that actually does the lookup (hub-and-spoke included), not shadowed, with something writing the record. Then it proves each answer in real CoreDNS servers built from the configuration, as written and with the suggested fix. On 2,998 public Terraform and Bicep units (4,205 endpoints): 151 of the 623 it could fully decide are broken as written, in 85 repos (149 names public, 25 NXDOMAIN); with the fix, all 754 names resolve privately; 3,343 come back can't tell, with the reason.",
      footerLink: [
        ...source("privatelink-dns-lint"),
        writeUp(
          "https://medium.com/@harshitnagila555/151-of-623-do-your-azure-private-endpoints-actually-resolve-privately-7865b9bd0b51"
        )
      ]
    },
    {
      projectName: "sigverify-conformance",
      kind: "tool",
      hue: "plum",
      emoji: "🔏",
      score: {
        value: 108,
        of: 112,
        label: "Admission verdicts that match cosign verify"
      },
      tagline:
        "Do admission controllers admit exactly the images cosign verify accepts?",
      license: "All rights reserved",
      limits: "A kind cluster with a local test CA; no public Sigstore.",
      seoTitle: "cosign vs Kyverno and policy-controller | Harshit Nagila",
      seoDescription:
        "Do Kubernetes admission controllers admit exactly the images cosign verify accepts? Tested across cosign v2 and v3 formats: 108 of 112 verdicts correct.",
      headline: "108 of 112 admission verdicts correct",
      tags: ["Kubernetes", "Security"],
      image: require("./assets/images/tool-sigverify-conformance.webp"),
      imageAlt:
        "sigverify-conformance infographic: matrix of admission verdicts, 108 of 112 correct, 2 false accepts and 2 false rejects",
      projectDesc:
        "Kyverno · sigstore policy-controller · cosign · kind. Checks whether Kubernetes admission controllers admit exactly the images cosign verify accepts, in every format cosign v2 and v3 sign in, on two registries. 108 of 112 verdicts correct: 2 false accepts (Kyverno v1.20.0 ignores a keyless identity pinned only by subjectExpression) and 2 false rejects (policy-controller v0.15.1 refuses cosign v3's default key-signed bundle).",
      footerLink: [
        ...source("sigverify-conformance"),
        writeUp(
          "https://medium.com/@harshitnagila555/108-of-112-do-kubernetes-admission-controllers-agree-with-cosign-e23da87a488b"
        )
      ]
    },
    {
      projectName: "argocd-crd-health",
      kind: "tool",
      hue: "teal",
      emoji: "🚦",
      score: {
        value: 131,
        of: 218,
        label: "Hidden failures surfaced on 152 unseen kinds"
      },
      tagline:
        "Health checks for the custom resources Argo CD has no check for.",
      license: "All rights reserved",
      limits:
        "A heuristic, opt-in per kind: a hand-written check is better when someone can write one.",
      seoTitle: "Argo CD health checks for custom resources | Harshit Nagila",
      seoDescription:
        "Generates a Lua health check for each CRD kind Argo CD has none for, so sync waves wait. On 152 unseen kinds it surfaced 131 of 218 hidden failures.",
      headline: "131 of 218 hidden failures surfaced",
      tags: ["Kubernetes", "Reliability"],
      image: require("./assets/images/tool-argocd-crd-health.webp"),
      imageAlt:
        "argocd-crd-health infographic: on unseen kinds, 314 of 458 failed or in-progress objects surfaced that Argo CD shows as fine today",
      projectDesc:
        "Go · Argo CD · Lua health checks · kind. Finds the custom resource kinds Argo CD has no health check for and generates one generic, conventions-based check per kind, so sync waves wait for them. On 152 kinds it never saw (734 objects from Argo CD v3.6.2's own test fixtures) it surfaces 131 of 218 failures and 183 of 240 in-progress objects that Argo CD shows as fine today, at the cost of 27 false alarms in 217 healthy objects.",
      footerLink: [
        ...source("argocd-crd-health"),
        writeUp(
          "https://medium.com/@harshitnagila555/57-9-vs-0-health-checks-for-the-crds-argo-cd-doesnt-know-2e2ccd165ca2"
        )
      ]
    },
    {
      projectName: "keda-scaler-wait-slo",
      kind: "tool",
      hue: "cyan",
      emoji: "⏱️",
      compare: {
        metric: "Replica-hours at the same lateness",
        better: "lower",
        rows: [
          {label: "This scaler", value: 98531, display: "98,531", ours: true},
          {
            label: "KEDA queue-length scaling",
            value: 106856,
            display: "106,856"
          },
          {label: "HPA CPU target", value: 150784, display: "150,784"}
        ]
      },
      tagline: "KEDA scaler that sizes queue workers for a wait-time SLO.",
      license: "All rights reserved",
      limits:
        "A simulated HPA loop over a public trace; it loses when the wait target is no longer than pod start-up.",
      seoTitle: "KEDA scaler for a queue wait-time SLO | Harshit Nagila",
      seoDescription:
        "KEDA external scaler that sizes queue workers to a wait-time SLO. Same lateness as KEDA queue-length scaling with 98,531 vs 106,856 replica-hours.",
      headline: "Same lateness as KEDA; KEDA used 8.4% more replica-hours",
      tags: ["Kubernetes", "Reliability"],
      image: require("./assets/images/tool-keda-scaler-wait-slo.webp"),
      imageAlt:
        "keda-scaler-wait-slo infographic: replica-hours against lateness, 98,531 for this scaler, 106,856 for KEDA queue-length scaling, 150,784 for an HPA CPU target",
      projectDesc:
        "Go · KEDA external scaler · Prometheus · queueing theory. Scales queue workers to a wait-time target (at most 1% of messages waiting over 30 s) instead of messages per replica. On 225 million messages from 306 held-out queue-triggered functions it matched KEDA queue-length scaling's lateness with 98,531 replica-hours against 106,856 (+8.4%), and 150,784 (+53%) for an HPA CPU target.",
      footerLink: [
        ...source("keda-scaler-wait-slo"),
        writeUp(
          "https://medium.com/@harshitnagila555/8-fewer-replica-hours-scaling-queue-workers-to-a-wait-target-d460f2bc885e"
        )
      ]
    },
    {
      projectName: "kubectl-hpa-tune",
      kind: "tool",
      hue: "violet",
      emoji: "📈",
      compare: {
        metric:
          "Fewer scale events per hour than the Kubernetes default (722 held-out services)",
        better: "higher",
        rows: [
          {
            label: "Tuned per service",
            value: 30.7,
            display: "30.7%",
            ours: true
          },
          {
            label: "Fixed common-practice setting (less under-provisioning)",
            value: 25.2,
            display: "25.2%"
          }
        ]
      },
      tagline: "Recommends HPA scaling behavior from a workload's own history.",
      license: "All rights reserved",
      limits: "One trace at one-minute resolution, and one real-cluster run.",
      seoTitle: "kubectl plugin to tune HPA behavior | Harshit Nagila",
      seoDescription:
        "Recommends HPA spec.behavior by replaying a workload's CPU history through an HPA simulator: 30.7% fewer scale events than the default on 722 services.",
      headline: "30.7% fewer scale events; a fixed setting got 25.2%",
      tags: ["Kubernetes", "Reliability"],
      image: require("./assets/images/tool-kubectl-hpa-tune.webp"),
      imageAlt:
        "kubectl-hpa-tune infographic: against the Kubernetes default, tuned per service -30.7% scale events, common practice -25.2%",
      projectDesc:
        "Go · kubectl plugin · HPA controller simulator · Prometheus. Recommends an HPA spec.behavior for one workload by replaying its own CPU history through a simulator of the HPA controller. On 722 held-out services from Alibaba's 2022 trace, scale events per hour fell 30.7% against the Kubernetes default; a fixed common-practice setting did about as well (25.2%, with less under-provisioning). On a real HPA in kind: 12 scale events with the default, 3 tuned.",
      footerLink: [
        ...source("kubectl-hpa-tune"),
        writeUp(
          "https://medium.com/@harshitnagila555/31-fewer-hpa-scale-events-and-a-fixed-setting-did-about-as-well-7de96bcb80cf"
        )
      ]
    },
    {
      projectName: "budgetproof",
      kind: "tool",
      hue: "orange",
      emoji: "💰",
      score: {
        value: 25,
        of: 25,
        label: "Repeats where all 4 budget invariants held (default config)"
      },
      tagline: "Do your LLM gateway's spend caps hold?",
      license: "All rights reserved",
      limits:
        "One replica at laptop scale; results hold for the tested image and config only.",
      seoTitle: "LiteLLM budget cap fault tests: budgetproof | Harshit Nagila",
      seoDescription:
        "Replays LiteLLM budget-cap failures: concurrent bursts, evicted spend counters, a stalled database. With reservation off, a 30-request burst spent 3x the cap.",
      headline: "4 invariants held in 25 of 25 repeats",
      tags: ["Reliability"],
      image: require("./assets/images/tool-budgetproof.webp"),
      imageAlt:
        "budgetproof infographic: a 30-request burst at a 10-request cap, 10 served with reservation on, 30 served (3x the cap) with it off",
      projectDesc:
        "Go · LiteLLM · Docker Compose · Redis · Postgres · Toxiproxy. A test harness that replays LiteLLM budget-cap failures (concurrent bursts, evicted spend counters, a stalled database) against a pinned image and config, and checks spend against what a local fake provider served. LiteLLM v1.111.0 with the default config held all four invariants in 25 of 25 repeats; with budget reservation off, a 30-request burst at a 10-request cap spent 3x the cap in 5 of 5.",
      footerLink: [
        ...source("budgetproof"),
        writeUp(
          "https://medium.com/@harshitnagila555/30-requests-a-cap-of-10-do-litellm-budgets-hold-under-load-65bc7484adc8"
        )
      ]
    },
    {
      projectName: "azure-whatif-filter",
      kind: "tool",
      hue: "sky",
      emoji: "🔍",
      tagline: "Filters known noise out of Azure what-if output.",
      license: "All rights reserved",
      limits:
        "Public what-if recordings and documentation examples only; no live Azure.",
      seoTitle: "Filter noise from Azure what-if output | Harshit Nagila",
      seoDescription:
        "Drops az deployment what-if noise only where a cited issue backs the rule. An earlier rule set hid 1 real change; narrowed, it hid 0 of 23.",
      headline: "Hid 1 real change on held-out issues; 0 of 23 after narrowing",
      tags: ["Azure", "IaC"],
      image: require("./assets/images/tool-azure-whatif-filter.webp"),
      imageAlt:
        "azure-whatif-filter infographic: a what-if diff with noise lines dropped and a real SKU change kept; 0 of 23 real changes hidden",
      projectDesc:
        "Go · Azure Resource Manager what-if · Bicep · GitHub Actions. Removes noise from az deployment what-if output only where a rule backed by a cited issue allows it, keeps every line no rule matches, and exits 2 when real changes remain. On public what-if recordings and documentation examples it hid 0 of 23 real property changes and removed 2 of 7 noise lines. An earlier rule set hid 1 real change on held-out issues and was narrowed since.",
      footerLink: [
        ...source("azure-whatif-filter"),
        writeUp(
          "https://medium.com/@harshitnagila555/5-5-recall-1-real-change-hidden-filtering-azure-what-if-noise-d10904c1a71d"
        )
      ]
    },
    {
      projectName: "Policy Synapse",
      kind: "prototype",
      license: "MIT",
      limits:
        "708/708 is by construction for single-predicate drift inside the declared domains; multi-predicate drift isn't benchmarked; synthetic data.",
      tags: ["Kubernetes", "Security", "IaC"],
      image: require("./assets/images/project-policy-synapse.webp"),
      imageAlt:
        "Policy Synapse infographic: 708 of 708 injected policy drifts caught, against 403 for example-based tests",
      projectDesc:
        "OPA/Rego · Gatekeeper · Terraform plan · Kubernetes · GitHub Actions. Checks that one governance rule means the same thing in CI, admission control, Terraform plans and at runtime, and fails the build when they diverge. Caught 708/708 injected policy drifts, where example-based tests caught 403.",
      footerLink: [
        ...github("policy-synapse"),
        writeUp(
          "https://medium.com/@harshitnagila555/one-rule-four-policies-testing-policy-as-code-across-enforcement-surfaces-38fa87a24ced"
        )
      ]
    },
    {
      projectName: "TerraCog",
      kind: "prototype",
      license: "MIT",
      limits:
        "One labeller, synthetic data, hand-set weights; the gain over provenance rules has a 95% interval of [-0.1964, 0.7679].",
      tags: ["AWS", "IaC"],
      image: require("./assets/images/project-terracog.webp"),
      imageAlt:
        "TerraCog infographic: mean regret 0.5893 across 56 drift cases, against 2.75 for always-revert",
      projectDesc:
        "Terraform · AWS CloudTrail · Python. Triages Terraform drift: links each drifted attribute to its CloudTrail actor and ticket, then recommends revert, codify, quarantine or page a human. Mean regret 0.5893 vs 2.75 for always-revert across 56 drift cases.",
      footerLink: [
        ...github("terracog"),
        writeUp(
          "https://medium.com/@harshitnagila555/when-terraform-and-the-cloud-disagree-which-one-is-right-3324a1553c4d"
        )
      ]
    },
    {
      projectName: "Hephaestus Ledger",
      kind: "prototype",
      license: "MIT",
      limits:
        "19/19 is by construction: I wrote both the scenarios and the verifier. Local test keys, not Sigstore; one false positive.",
      tags: ["Security"],
      image: require("./assets/images/project-hephaestus-ledger.webp"),
      imageAlt:
        "Hephaestus Ledger infographic: 19 of 19 injected provenance breaks found, against 5 of 19 for a manual release manifest",
      projectDesc:
        "SLSA/in-toto · CycloneDX · OCI · GitHub OIDC · Terraform. Verifies that every live component of an AI deployment (image, SBOM, model config, infra, policy, identity) traces back to one approver-signed release. Found 19/19 injected provenance breaks vs 5/19 for a manual release manifest.",
      footerLink: [
        ...github("hephaestus-ledger"),
        writeUp(
          "https://medium.com/@harshitnagila555/your-image-is-signed-is-your-ai-deployment-01c2dbaa572a"
        )
      ]
    },
    {
      projectName: "AWS ECS Platform Blueprint",
      kind: "lab",
      tags: ["AWS", "IaC"],
      image: require("./assets/images/project-aws-ecs-platform-blueprint.webp"),
      imageAlt:
        "AWS ECS Platform Blueprint diagram: three-tier VPC across two Availability Zones with ECS Fargate and RDS PostgreSQL, deployed by CI, Terraform and CD workflows with a production approval gate",
      projectDesc:
        "Terraform · ECS Fargate · GitHub Actions · Prometheus. A three-tier AWS VPC across 2 Availability Zones with ECS Fargate and RDS PostgreSQL, built from 4 lifecycle-based Terraform modules with isolated staging and prod stacks. 3 GitHub Actions workflows (CI, Terraform, CD) test, scan and deploy to staging, then gate production on human approval; Prometheus, Grafana and CloudWatch alarms to SNS.",
      footerLink: github("aws-ecs-platform-blueprint")
    },
    {
      projectName: "AWS ECS Terraform",
      kind: "lab",
      tags: ["AWS", "IaC"],
      image: require("./assets/images/project-aws-ecs-terraform.webp"),
      imageAlt:
        "AWS ECS Terraform diagram: Internet to ALB to ECS Fargate to RDS PostgreSQL, with 57 resources planned for dev and 58 for prod",
      projectDesc:
        "Terraform · ECS Fargate · RDS PostgreSQL · ALB · GitHub Actions. Hotel-booking platform infrastructure (Internet → ALB → Fargate → RDS) with separate dev and prod environments, plus a local Postgres setup with migrations, seed data and self-checking backup/restore. Plans 57 resources for dev and 58 for prod.",
      footerLink: github("aws-ecs-terraform")
    },
    {
      projectName: "Titan Fleet",
      kind: "prototype",
      license: "MIT",
      limits:
        "Most of the gap to the class-blind baselines is by construction; parameters were tuned on the same 25 scenarios, so only the seeds are held out.",
      tags: ["Reliability"],
      image: require("./assets/images/project-titan-fleet.webp"),
      imageAlt:
        "Titan Fleet infographic: total regret $1,314.65 across 25 failure scenarios, against $3,320.88 for static routing",
      projectDesc:
        "Python · SciPy LP · HPA-style autoscaling · Prometheus metrics. A cost- and SLO-aware router and autoscaler for LLM fleets mixing managed APIs (Azure OpenAI-like, Bedrock-like) with a self-hosted GPU pool. Total regret $1,314.65 vs $3,320.88 for static routing across 25 failure scenarios.",
      footerLink: [
        ...github("titan-fleet"),
        writeUp(
          "https://medium.com/@harshitnagila555/your-llm-gateway-and-your-gpu-autoscaler-dont-share-a-budget-31f0278bc1aa"
        )
      ]
    },
    {
      projectName: "Chaos Witness",
      kind: "prototype",
      license: "MIT",
      limits:
        "7/7 is by construction: I wrote the obligations and planted the weaknesses.",
      tags: ["Reliability"],
      image: require("./assets/images/project-chaos-witness.webp"),
      imageAlt:
        "Chaos Witness infographic: 7 of 7 planted weaknesses caught, against 3 of 7 for HTTP 500 everywhere",
      projectDesc:
        "Python · HTTP fault-injection proxies · GitHub Actions. Generates chaos campaigns from an AI platform's assurance contract and judges each obligation from evidence the platform does not write itself. Caught 7/7 planted weaknesses vs 3/7 for HTTP-500-everywhere.",
      footerLink: [
        ...github("chaos-witness"),
        writeUp(
          "https://medium.com/@harshitnagila555/your-chaos-test-passed-which-guarantee-did-it-actually-check-b34b55fc8353"
        )
      ]
    },
    {
      projectName: "FaultWeaver",
      kind: "prototype",
      license: "MIT",
      limits:
        "The simulator and the scorer share one fault model, so it shows the gate works as designed, not on real incidents.",
      tags: ["Reliability"],
      image: require("./assets/images/project-faultweaver.webp"),
      imageAlt:
        "FaultWeaver infographic: 11 unsafe remediations over 240 incidents, against 29 for an ungated agent",
      projectDesc:
        "Python · AIOps / observability simulation. Gates automated root-cause fixes on independent telemetry evidence, running read-only probes or escalating when the evidence is thin. 11 unsafe remediations vs 29 for an ungated agent over 240 incidents.",
      footerLink: [
        ...github("faultweaver"),
        writeUp(
          "https://medium.com/@harshitnagila555/right-service-wrong-fix-adc57294a60e"
        )
      ]
    },
    {
      projectName: "Aegis Nexus",
      kind: "prototype",
      license: "MIT",
      limits:
        "The numbers follow from the lifetimes and scopes I chose; the baselines are modelled, not deployed; root compromise isn't bounded.",
      tags: ["Security"],
      image: require("./assets/images/project-aegis-nexus.webp"),
      imageAlt:
        "Aegis Nexus infographic: leaked authority of 7.06 weight-hours after a compromise, against 242,782.01 for RFC 8693 token exchange",
      projectDesc:
        "Python · Ed25519/JWT · SPIFFE IDs · RFC 8693. Key-bound delegation chains for multi-cloud AI agents, where every hop can only narrow capabilities and lifetime. Leaked authority after a compromise: 7.06 weight-hours vs 242,782.01 for RFC 8693 token exchange.",
      footerLink: [
        ...github("aegis-nexus"),
        writeUp(
          "https://medium.com/@harshitnagila555/the-linter-should-not-hold-the-keys-to-the-kingdom-6a7d0e97580d"
        )
      ]
    },
    {
      projectName: "Carbon Oracle",
      kind: "prototype",
      license: "MIT",
      limits:
        "A simulator, so no real carbon was saved; under tail shift it misses 10.5% against a promised 5%.",
      tags: [],
      image: require("./assets/images/project-carbon-oracle.webp"),
      imageAlt:
        "Carbon Oracle infographic: 8 deadline misses in 800 jobs, against 101 without the deadline bound",
      projectDesc:
        "Python · real GB grid carbon-intensity data. Places delay-tolerant AI jobs at the lowest-carbon region and start time under a probabilistic deadline bound. 8/800 deadline misses vs 101/800 without the bound.",
      footerLink: [
        ...github("carbon-oracle"),
        writeUp(
          "https://medium.com/@harshitnagila555/the-last-clean-window-why-carbon-aware-schedulers-miss-deadlines-eba9a8b7bcbc"
        )
      ]
    }
  ],
  display: true // Set false to hide this section, defaults to true
};

// Achievement Section
// Include certificates, talks etc

const achievementSection = {
  title: "Certifications & Awards",
  subtitle: "Certifications and recognition I have earned along the way",

  achievementsCards: [
    {
      title: "AWS Certified CloudOps Engineer – Associate",
      subtitle: "Amazon Web Services · Sep 2026",
      validTo: "Sep 2029",
      footerLink: [
        {
          name: "Verify",
          url: "https://www.credly.com/badges/7b90c6a8-dfcb-4171-ab7c-8d6fbc4b7e18/linked_in_profile"
        }
      ]
    },
    {
      title: "HashiCorp Certified: Terraform Associate (004)",
      subtitle: "HashiCorp · Apr 2026",
      validTo: "Apr 2028",
      footerLink: [
        {
          name: "Verify",
          url: "https://www.credly.com/badges/741e0fc4-9acb-42c5-9562-7482f69ad33e/linked_in_profile"
        }
      ]
    },
    {
      title: "AWS Certified Cloud Practitioner",
      subtitle: "Amazon Web Services · Aug 2026",
      validTo: "Sep 2029",
      footerLink: [
        {
          name: "Verify",
          url: "https://www.credly.com/badges/fa5f3064-8772-4b4f-bfc5-4cd57ff923ec/linked_in_profile"
        }
      ]
    },
    {
      title: "Microsoft Certified: Azure Fundamentals (AZ-900)",
      subtitle: "Microsoft · Jan 2026",
      footerLink: [
        {
          name: "Verify",
          url: "https://learn.microsoft.com/en-us/users/harshitnagila-3394/credentials/b8b55c8c66d9c35e"
        }
      ]
    },
    {
      title: "Oracle Cloud Infrastructure 2025 Certified Foundations Associate",
      subtitle: "Oracle · Sep 2025",
      validTo: "Sep 2027",
      footerLink: [
        {
          name: "Verify",
          url: "https://catalog-education.oracle.com/pls/certview/sharebadge?id=C027BDDB1C28453473829BAF2D84B8D4F0143DC59DE8819500A2C37ED4790458"
        }
      ]
    },
    {
      title: "Claude Certified Associate – Foundations",
      subtitle: "Anthropic · Nov 2026",
      validTo: "Nov 2027",
      footerLink: [
        {
          name: "Verify",
          url: "https://www.credly.com/badges/bd567453-d9e0-408c-8679-cf83c32ace25/linked_in_profile"
        }
      ]
    },
    {
      title: "Google Cybersecurity Professional Certificate",
      subtitle: "Google · Coursera · Jun 2026",
      footerLink: [
        {
          name: "Verify",
          url: "https://www.coursera.org/account/accomplishments/specialization/V0QVD7LS7G6A"
        }
      ]
    },
    {
      title: "DevOps for Enterprise Agility",
      course: true, // a course badge: not counted as a certification
      subtitle: "IBM · Aug 2024",
      footerLink: [
        {
          name: "Verify",
          url: "https://www.credly.com/badges/2fd9e098-aee1-4b6b-b84c-290574834dd1/public_url"
        }
      ]
    },
    {
      title: "Employee of the Quarter & Star Performer",
      award: true, // not counted as a certification
      subtitle:
        "CustomerInsights.AI · Employee of the Quarter (Q1 2025) and Star Performer (Mar 2025) for ciATHENA's launch.",
      footerLink: []
    }
  ],
  display: true // Set false to hide this section, defaults to true
};

// Writing page intro (nav label "Writing", path /blog/)

const blogSection = {
  title: "Writing",
  subtitle:
    "Write-ups of what I build and measure: the numbers, what did not work, and the limits.",
  display: true // Set false to hide this section, defaults to true
};

// Writing (/blog/): one dated list, newest first. Titles exactly as published.
// Scheduled posts carry publishAt (UTC) and appear after the first build past
// that time (scripts/prerender.js and the Writing page use the same rule).
// Published: the live Medium feed and the profile README's Writing list.
// Scheduled: content/SCHEDULE_WAVE2.md (re-check each title once it is live).
// repo: a DevOps tool's repo links its tool page; any other repo links GitHub.
const articles = [
  {
    title:
      "151 of 623: Do Your Azure Private Endpoints Actually Resolve Privately?",
    url: "https://medium.com/@harshitnagila555/151-of-623-do-your-azure-private-endpoints-actually-resolve-privately-7865b9bd0b51",
    date: "2026-12-23",
    publishAt: "2026-12-22T19:34:00Z",
    repo: "privatelink-dns-lint"
  },
  {
    title: "5.5% Recall, 1 Real Change Hidden: Filtering Azure What-If Noise",
    url: "https://medium.com/@harshitnagila555/5-5-recall-1-real-change-hidden-filtering-azure-what-if-noise-d10904c1a71d",
    date: "2026-12-11",
    repo: "azure-whatif-filter"
  },
  {
    title: "Ask for 0.01 OOM Kills a Day, Get 0.0101: A VPA Recommender",
    url: "https://medium.com/@harshitnagila555/ask-for-0-01-oom-kills-a-day-get-0-0101-a-vpa-recommender-b00cf9451067",
    date: "2026-12-11",
    repo: "vpa-recommender-oom-budget"
  },
  {
    title: "31% Fewer HPA Scale Events, and a Fixed Setting Did About as Well",
    url: "https://medium.com/@harshitnagila555/31-fewer-hpa-scale-events-and-a-fixed-setting-did-about-as-well-7de96bcb80cf",
    date: "2026-12-11",
    repo: "kubectl-hpa-tune"
  },
  {
    title: "8% Fewer Replica-Hours: Scaling Queue Workers to a Wait Target",
    url: "https://medium.com/@harshitnagila555/8-fewer-replica-hours-scaling-queue-workers-to-a-wait-target-d460f2bc885e",
    date: "2026-12-05",
    repo: "keda-scaler-wait-slo"
  },
  {
    title: "57.9% vs 0%: Health Checks for the CRDs Argo CD Doesn't Know",
    url: "https://medium.com/@harshitnagila555/57-9-vs-0-health-checks-for-the-crds-argo-cd-doesnt-know-2e2ccd165ca2",
    date: "2026-12-05",
    repo: "argocd-crd-health"
  },
  {
    title: "30 Requests, a Cap of 10: Do LiteLLM Budgets Hold Under Load?",
    url: "https://medium.com/@harshitnagila555/30-requests-a-cap-of-10-do-litellm-budgets-hold-under-load-65bc7484adc8",
    date: "2026-12-05",
    repo: "budgetproof"
  },
  {
    title: "108 of 112: Do Kubernetes Admission Controllers Agree With Cosign?",
    url: "https://medium.com/@harshitnagila555/108-of-112-do-kubernetes-admission-controllers-agree-with-cosign-e23da87a488b",
    date: "2026-12-05",
    repo: "sigverify-conformance"
  },
  {
    title: "163 Broken vs 1: Moving KQL Off Legacy Container Apps Tables",
    url: "https://medium.com/@harshitnagila555/163-broken-vs-1-moving-kql-off-legacy-container-apps-tables-08ba9b70ccc6",
    date: "2026-12-05",
    repo: "kql-cutover"
  },
  {
    title: "Who Can Actually Assume Your CI Role?",
    url: "https://medium.com/@harshitnagila555/who-can-actually-assume-your-ci-role-8921adea4ffd",
    date: "2026-11-28",
    repo: "janus-gate"
  },
  {
    title: "The Last Clean Window: Why Carbon-Aware Schedulers Miss Deadlines",
    url: "https://medium.com/@harshitnagila555/the-last-clean-window-why-carbon-aware-schedulers-miss-deadlines-eba9a8b7bcbc",
    date: "2026-11-21",
    repo: "carbon-oracle"
  },
  {
    title:
      "Your Canary Analysis Checks Every Minute. Its Statistics Assume You Check Once.",
    url: "https://medium.com/@harshitnagila555/your-canary-analysis-checks-every-minute-its-statistics-assume-you-check-once-c747072e73b3",
    date: "2026-11-17",
    repo: "rollouts-plugin-metric-sequential"
  },
  {
    title: "Your Chaos Test Passed. Which Guarantee Did It Actually Check?",
    url: "https://medium.com/@harshitnagila555/your-chaos-test-passed-which-guarantee-did-it-actually-check-b34b55fc8353",
    date: "2026-11-14",
    repo: "chaos-witness"
  },
  {
    title: "The Linter Should Not Hold the Keys to the Kingdom",
    url: "https://medium.com/@harshitnagila555/the-linter-should-not-hold-the-keys-to-the-kingdom-6a7d0e97580d",
    date: "2026-11-07",
    repo: "aegis-nexus"
  },
  {
    title: "Right Service, Wrong Fix",
    url: "https://medium.com/@harshitnagila555/right-service-wrong-fix-adc57294a60e",
    date: "2026-10-31",
    repo: "faultweaver"
  },
  {
    title: "When Terraform and the Cloud Disagree, Which One Is Right?",
    url: "https://medium.com/@harshitnagila555/when-terraform-and-the-cloud-disagree-which-one-is-right-3324a1553c4d",
    date: "2026-10-24",
    repo: "terracog"
  },
  {
    title: "Your LLM Gateway and Your GPU Autoscaler Don’t Share a Budget",
    url: "https://medium.com/@harshitnagila555/your-llm-gateway-and-your-gpu-autoscaler-dont-share-a-budget-31f0278bc1aa",
    date: "2026-10-17",
    repo: "titan-fleet"
  },
  {
    title: "Your Image Is Signed. Is Your AI Deployment?",
    url: "https://medium.com/@harshitnagila555/your-image-is-signed-is-your-ai-deployment-01c2dbaa572a",
    date: "2026-10-10",
    repo: "hephaestus-ledger"
  },
  {
    title:
      "One Rule, Four Policies: Testing Policy-as-Code Across Enforcement Surfaces",
    url: "https://medium.com/@harshitnagila555/one-rule-four-policies-testing-policy-as-code-across-enforcement-surfaces-38fa87a24ced",
    date: "2026-10-03",
    repo: "policy-synapse"
  },
  {
    title:
      "AI Agents Are Writing Your Infrastructure Code. Is Anyone Governing It?",
    url: "https://medium.com/@harshitnagila555/ai-agents-are-writing-your-infrastructure-code-is-anyone-governing-it-2a2db17750f7",
    date: "2026-09-11"
  },
  {
    title: "Forty Minutes Was Enough",
    url: "https://medium.com/@harshitnagila555/forty-minutes-was-enough-19709bc59072",
    date: "2026-08-15"
  },
  {
    title: "Deploy Without Fear",
    url: "https://medium.com/@harshitnagila555/deploy-without-fear-5992ac7dbca6",
    date: "2026-07-04"
  },
  {
    title: "The Key Nobody Wants to Rotate",
    url: "https://medium.com/@harshitnagila555/090ed2b7163f",
    date: "2026-12-05",
    publishAt: "2026-12-05T06:45:00Z",
    repo: "chronos-keys"
  },
  {
    title: "Your AI Agent Can Send the Refund. Can It Unsend It?",
    url: "https://medium.com/@harshitnagila555/c6c72514aa99",
    date: "2026-12-08",
    publishAt: "2026-12-08T09:15:00Z",
    repo: "penelope-loom"
  },
  {
    title: "Canarying an LLM Feature When the Judge Is Biased",
    url: "https://medium.com/@harshitnagila555/11caad5606d8",
    date: "2026-12-12",
    publishAt: "2026-12-12T05:15:00Z",
    repo: "canary-tribunal"
  },
  {
    title: "Which Change Made the AI Bill Jump?",
    url: "https://medium.com/@harshitnagila555/f4b11b59d454",
    date: "2026-12-15",
    publishAt: "2026-12-15T02:45:00Z",
    repo: "midas-lens"
  },
  {
    title: "Green on Day 1, Green on Day 90: Did the Control Actually Operate?",
    url: "https://medium.com/@harshitnagila555/2f2b8b642881",
    date: "2026-12-19",
    publishAt: "2026-12-19T05:30:00Z",
    repo: "argus-evidence"
  },
  {
    title:
      "Green Build, Broken App: Scoring Dependency Updates by What Your Code Actually Calls",
    url: "https://medium.com/@harshitnagila555/8dabe187efb1",
    date: "2026-12-22",
    publishAt: "2026-12-22T08:00:00Z",
    repo: "cassandra-upgrade"
  },
  {
    title: "One Failed Request Is Not a 333x Burn",
    url: "https://medium.com/@harshitnagila555/83e46b069f5c",
    date: "2026-12-26",
    publishAt: "2026-12-26T07:15:00Z",
    repo: "burn-sentry"
  },
  {
    title:
      "Redacted Here, Leaking There: Tracing Where Sensitive Telemetry Actually Lands",
    url: "https://medium.com/@harshitnagila555/17a72cd39c35",
    date: "2026-12-29",
    publishAt: "2026-12-29T02:30:00Z",
    repo: "ariadne-thread"
  },
  {
    title: "Rolling Back the Code Doesn't Roll Back the Release",
    url: "https://medium.com/@harshitnagila555/f91f1dfd6a34",
    date: "2027-01-02",
    publishAt: "2027-01-02T04:45:00Z",
    repo: "orpheus-rollback"
  }
];

// Resume Section
const resumeSection = {
  title: "Resume",
  subtitle: "Experience, education, skills and certifications.",
  display: true // Set false to hide this section, defaults to true
};

const contactInfo = {
  title: "Contact Me",
  subtitle:
    "Email is the quickest way to reach me. Code, write-ups and profiles are linked below.",
  number: "+91-8445371903",
  email_address: "harshitnagila3355@gmail.com"
};

// "Releases" block in the header card, newest first
// (dates from `gh release view v0.1.0`).
const releases = {
  summary: "Go · Apache-2.0 · SLSA build provenance",
  items: [
    {
      name: "vpa-recommender-oom-budget",
      version: "v0.1.0",
      date: "18 Nov 2026",
      url: "https://github.com/harshit3355/vpa-recommender-oom-budget/releases/tag/v0.1.0"
    },
    {
      name: "rollouts-plugin-metric-sequential",
      flagship: true, // the one release phones show in the header
      version: "v0.1.0",
      date: "17 Nov 2026",
      url: "https://github.com/harshit3355/rollouts-plugin-metric-sequential/releases/tag/v0.1.0"
    }
  ]
};

// GoatCounter site code ("<code>.goatcounter.com"). Empty: no analytics
// script and no request. GoatCounter sets no cookies, so no banner either.
const analytics = {goatcounter: ""};

// Pull requests merged into other projects (Open source page), in display
// order: each group is an h2. Each one was checked as merged with
// `gh api repos/<repo>/pulls/<number> --jq .merged`. Backticks in `change`
// render as code. issue: the issue I filed first, when there is one.
// tags: ["Kubernetes"] puts the PR in the Related row of Kubernetes tools.
const upstreamContributions = {
  title: "Open source",
  subtitle:
    "Fixes I've had merged into other projects, reviewed and accepted by their maintainers.",
  total: "100+ merged in total",
  fullListUrl:
    "https://github.com/harshit3355/harshit3355#-upstream-open-source-contributions",
  pullRequests: [
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "Argo CD",
      repo: "argoproj/argo-cd",
      number: 31306,
      merged: "Dec 2026",
      change:
        "`argocd login` rejects a server address with a URL scheme and says to remove it, instead of failing later with “too many colons in address”."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "Argo CD",
      repo: "argoproj/argo-cd",
      number: 29993,
      merged: "Dec 2026",
      change:
        "The client-side to server-side apply migration accepts a comma-separated list of field managers instead of one."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "helm-diff",
      repo: "databus23/helm-diff",
      number: 1122,
      merged: "Dec 2026",
      change:
        "`helm diff upgrade` warns when a change touches an immutable field, such as a Deployment’s `spec.selector`, instead of the upgrade failing later with “field is immutable”."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "Kubeshark",
      repo: "kubeshark/kubeshark",
      number: 1983,
      merged: "Dec 2026",
      change:
        "Syncing scripts updates an existing script in place instead of sometimes adding a duplicate, which depended on Go’s random map order."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "stern",
      repo: "stern/stern",
      number: 423,
      merged: "Dec 2026",
      change: "Expands `~` in the `--template-file` path."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "Reloader",
      repo: "stakater/Reloader",
      number: 1288,
      merged: "Dec 2026",
      change:
        "Adds a Webex alert sink (`ALERT_SINK=webex`), so reload alerts reach Webex without a translating proxy."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "kor",
      repo: "yonahd/kor",
      number: 706,
      merged: "Dec 2026",
      change:
        "A Job that was suspended and then resumed is no longer reported as unused, or deleted with `--delete`, while it is running."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "kor",
      repo: "yonahd/kor",
      number: 707,
      merged: "Dec 2026",
      change:
        "Looks at all EndpointSlices of a Service before calling it unused, so a dual-stack Service with one empty slice is no longer reported or deleted."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "kor",
      repo: "yonahd/kor",
      number: 711,
      merged: "Dec 2026",
      change:
        "A ClusterRole that reaches a used one through several levels of aggregation is no longer reported as unused, or deleted with `--delete`."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "kor",
      repo: "yonahd/kor",
      number: 709,
      merged: "Dec 2026",
      change:
        "A CRD whose instances can't be listed, for example because of missing permissions, is no longer reported as unused."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "kor",
      repo: "yonahd/kor",
      number: 726,
      merged: "Dec 2026",
      change:
        "A VolumeAttachment is no longer reported as unused while its volume is still attached to a node."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "kor",
      repo: "yonahd/kor",
      number: 710,
      merged: "Dec 2026",
      change:
        "A ServiceAccount that is only bound in other namespaces is no longer reported as unused, or deleted with `--delete`."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "kor",
      repo: "yonahd/kor",
      number: 738,
      merged: "Jan 2027",
      change:
        "Tells a Role and a ClusterRole with the same name apart, so one that is in use no longer hides an unused one."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "kor",
      repo: "yonahd/kor",
      number: 652,
      merged: "Nov 2026",
      change:
        "Looks up RoleBinding ServiceAccount subjects in their own namespace."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "helm-dashboard",
      repo: "komodorio/helm-dashboard",
      number: 797,
      merged: "Dec 2026",
      change:
        "An install whose hook never finishes ends after 5 minutes. Before, it never ended and blocked the list of releases until a restart."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "helm-dashboard",
      repo: "komodorio/helm-dashboard",
      number: 795,
      merged: "Dec 2026",
      change:
        "Saves the index of a new repository in the configured cache, so its charts open right away instead of failing with “Repo index is corrupt or missing”."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "helm-dashboard",
      repo: "komodorio/helm-dashboard",
      number: 798,
      merged: "Dec 2026",
      change:
        "Shows the logs of a failed Helm test, which usually say why it failed. Before, they were only shown when the test passed."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "helm-dashboard",
      repo: "komodorio/helm-dashboard",
      number: 775,
      merged: "Nov 2026",
      change: "Reports health for Pods that are Running, Succeeded or Failed."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "k8sgpt",
      repo: "k8sgpt-ai/k8sgpt",
      number: 2107,
      merged: "Dec 2026",
      change:
        "The Log analyzer also reads the logs of sidecar containers, such as a service mesh proxy or a log shipper."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "k8sgpt",
      repo: "k8sgpt-ai/k8sgpt",
      number: 2108,
      merged: "Jan 2027",
      change:
        "A Prometheus that reads its scrape configurations from `scrape_config_files` is no longer reported as having none."
    },
    {
      group: "Kubernetes",
      tags: ["Kubernetes"],
      project: "k8sgpt",
      repo: "k8sgpt-ai/k8sgpt",
      number: 2106,
      merged: "Dec 2026",
      change:
        "`k8sgpt auth update` keeps the saved temperature instead of resetting it to 0.7."
    },
    {
      group: "Terraform and IaC",
      project: "tflint",
      repo: "terraform-linters/tflint",
      number: 2702,
      merged: "Dec 2026",
      change:
        "`tflint --recursive` no longer inspects nothing and exits 0 when the `--chdir` base directory starts with a dot."
    },
    {
      group: "Terraform and IaC",
      project: "tflint",
      repo: "terraform-linters/tflint",
      number: 2768,
      merged: "Dec 2026",
      change:
        "Loads `terraform.tfvars.json` automatically, as Terraform does, so rules see the configured values and not the defaults."
    },
    {
      group: "Terraform and IaC",
      project: "Terratest",
      repo: "gruntwork-io/terratest",
      number: 2011,
      merged: "Dec 2026",
      change:
        "The folder-copy and Terraform file search helpers no longer return nothing when the folder sits under a hidden directory, such as `~/.cache/project`."
    },
    {
      group: "Terraform and IaC",
      project: "pyinfra",
      repo: "pyinfra-dev/pyinfra",
      number: 2299,
      merged: "Dec 2026",
      change:
        "`files.block` quotes its input, so a line in the text it writes can no longer end the shell command and run as one."
    },
    {
      group: "Terraform and IaC",
      project: "sops",
      repo: "getsops/sops",
      number: 2499,
      merged: "Dec 2026",
      change:
        "`sops encrypt` and `sops edit` no longer drop `--encryption-context` when the AWS KMS key comes from `.sops.yaml`."
    },
    {
      group: "Terraform and IaC",
      project: "sops",
      repo: "getsops/sops",
      number: 2494,
      merged: "Dec 2026",
      change:
        "`sops updatekeys` no longer saves a file that nobody can decrypt when the rule for it has no keys."
    },
    {
      group: "Terraform and IaC",
      project: "sops",
      repo: "getsops/sops",
      number: 2498,
      merged: "Dec 2026",
      change:
        "`sops updatekeys` and `sops groups` follow the decryption order, so a local age key is tried before a remote Vault key."
    },
    {
      group: "Terraform and IaC",
      project: "sops",
      repo: "getsops/sops",
      number: 2495,
      merged: "Dec 2026",
      change:
        "`sops publish --recursive` with a single file keeps its name instead of uploading it as `.`."
    },
    {
      group: "Terraform and IaC",
      project: "sops",
      repo: "getsops/sops",
      number: 2500,
      merged: "Dec 2026",
      change:
        "`sops exec-env` warns when a file has more than one document. It only uses the first one, and that was silent before."
    },
    {
      group: "Terraform and IaC",
      project: "cdk-from-cfn",
      repo: "cdklabs/cdk-from-cfn",
      number: 1379,
      merged: "Nov 2026",
      change:
        "Emits `Fn::FindInMap` for mapping lookups whose keys are only known at deploy time."
    },
    {
      group: "Containers",
      project: "Docker official images",
      repo: "docker-library/official-images",
      number: 22825,
      merged: "Nov 2026",
      change:
        "The `java-ca-certificates` test ignores the HTTP status of the google.com request."
    },
    {
      group: "Containers",
      project: "docker-mailserver",
      repo: "docker-mailserver/docker-mailserver",
      number: 4868,
      merged: "Nov 2026",
      change: "`setup email restrict add send` applies on all ports."
    },
    {
      group: "Containers",
      project: "Dozzle",
      repo: "amir20/dozzle",
      number: 6018,
      merged: "Dec 2026",
      change:
        "An alert to a webhook that has moved is reported as failed. Before, it was lost and shown as sent."
    },
    {
      group: "Containers",
      project: "Dozzle",
      repo: "amir20/dozzle",
      number: 6017,
      merged: "Dec 2026",
      change:
        "The rules of a deleted destination no longer send their alerts to a new one after a restart."
    },
    {
      group: "Containers",
      project: "Dozzle",
      repo: "amir20/dozzle",
      number: 6019,
      merged: "Dec 2026",
      change:
        "Shows the new memory and CPU limits right after `docker update`, without a restart."
    },
    {
      group: "Containers",
      project: "Dozzle",
      repo: "amir20/dozzle",
      number: 6022,
      merged: "Dec 2026",
      change:
        "Over MCP, a user with a filter only sees the hosts they have containers on."
    },
    {
      group: "Containers",
      project: "Dozzle",
      repo: "amir20/dozzle",
      number: 6029,
      merged: "Dec 2026",
      change:
        "A container that is paused when Dozzle starts gets its CPU and memory values once it runs again."
    },
    {
      group: "Containers",
      project: "Dozzle",
      repo: "amir20/dozzle",
      number: 6030,
      merged: "Dec 2026",
      change:
        "When the logs of a container on an agent can't be read, Dozzle shows the error and no longer says that the container stopped."
    },
    {
      group: "Containers",
      project: "Dozzle",
      repo: "amir20/dozzle",
      number: 6032,
      merged: "Dec 2026",
      change: "A custom header can set the content type of an alert webhook."
    },
    {
      group: "Observability and CI",
      project: "Logdy",
      repo: "logdyhq/logdy-core",
      number: 177,
      merged: "Dec 2026",
      change:
        "A host named in `--cors-origin` can open Logdy by name instead of getting `host not allowed`. Every other name is still refused, to stop DNS rebinding."
    },
    {
      group: "Observability and CI",
      project: "Logdy",
      repo: "logdyhq/logdy-core",
      number: 178,
      merged: "Dec 2026",
      change:
        "Following the systemd journal works again. Before, it showed nothing."
    },
    {
      group: "Observability and CI",
      project: "Logdy",
      repo: "logdyhq/logdy-core",
      number: 180,
      merged: "Dec 2026",
      change:
        "A rotated log file is not read a second time when its new name matches the pattern too."
    },
    {
      group: "Observability and CI",
      project: "Logdy",
      repo: "logdyhq/logdy-core",
      number: 179,
      merged: "Dec 2026",
      change: "Loads the last line of a file that does not end with a newline."
    },
    {
      group: "Observability and CI",
      project: "Glances",
      repo: "nicolargo/glances",
      number: 4094,
      merged: "Dec 2026",
      change:
        "The cloud plugin shows EC2 instances that require IMDSv2. Before, it showed nothing for them."
    },
    {
      group: "Observability and CI",
      project: "Glances",
      repo: "nicolargo/glances",
      number: 4096,
      merged: "Dec 2026",
      change:
        "Reports every engine core of a multi-core Rockchip chip, such as the RK3588."
    },
    {
      group: "Observability and CI",
      project: "Woodpecker CI",
      repo: "woodpecker-ci/woodpecker",
      number: 7838,
      merged: "Dec 2026",
      change:
        "`woodpecker-cli exec` uses `--repo` and the two previous-deployment flags instead of ignoring them."
    },
    {
      group: "Observability and CI",
      project: "redis_exporter",
      repo: "oliver006/redis_exporter",
      number: 1252,
      merged: "Dec 2026",
      change:
        "Runs every Lua script even when one of them fails. Before, one error stopped the rest, in random order, so healthy metrics came and went."
    },
    {
      group: "Observability and CI",
      project: "redis_exporter",
      repo: "oliver006/redis_exporter",
      number: 1253,
      merged: "Dec 2026",
      change:
        "A search index that fails `FT.INFO`, for example because the user may not read it, no longer hides the metrics of the indexes after it."
    },
    {
      group: "Observability and CI",
      project: "redis_exporter",
      repo: "oliver006/redis_exporter",
      number: 1223,
      issue: 1222, // reported first, then fixed
      merged: "Nov 2026",
      change:
        "Stops the Redis password leaking into the scrape-error metric when the address can't be parsed."
    },
    {
      group: "Observability and CI",
      project: "vfox",
      repo: "version-fox/vfox",
      number: 1281,
      merged: "Dec 2026",
      change:
        "Adds `vfox latest`, which shows the version `install` would pick, without installing it."
    },
    {
      group: "Observability and CI",
      project: "vfox",
      repo: "version-fox/vfox",
      number: 1278,
      merged: "Dec 2026",
      change: "`vfox current --long` names the file that selects each version."
    },
    {
      group: "Observability and CI",
      project: "vfox",
      repo: "version-fox/vfox",
      number: 1277,
      merged: "Dec 2026",
      change:
        "The release job fails when a package upload to Gemfury fails, instead of passing with the package missing."
    },
    {
      group: "Observability and CI",
      project: "reviewdog",
      repo: "reviewdog/reviewdog",
      number: 3003,
      merged: "Nov 2026",
      change: "Keeps parsing after an errorformat line longer than 64 KiB."
    }
  ]
};

// Proof tiles on the About page. Counts are computed from the lists above so
// they stay right when a project, release or certification is added.
const tools = bigProjects.projects.filter(p => p.kind === "tool");
const releasedCount = tools.filter(p => p.license === "Apache-2.0").length;
const certificationCount = achievementSection.achievementsCards.filter(
  card => !card.award && !card.course
).length;
const prs = upstreamContributions.pullRequests;
// The first project of the first two groups (Argo CD, tflint).
const upstreamLeads = [...new Set(prs.map(pr => pr.group))]
  .slice(0, 2)
  .map(group => prs.find(pr => pr.group === group).project);

const trackRecord = {
  title: "Track record",
  stats: [
    {
      id: "apps",
      value: "29",
      label:
        "container apps across dev, QA and prod, serving 10k+ requests a day",
      href: "/resume/"
    },
    {
      id: "rel",
      value: String(releasedCount),
      label: `tools released under Apache-2.0, ${
        tools.length - releasedCount
      } more with public source`,
      href: "/projects/"
    },
    {
      id: "cert",
      value: String(certificationCount),
      label:
        "certifications, including AWS CloudOps Engineer – Associate and Terraform Associate",
      href: "/resume/certifications/"
    },
    // Last: its logo row needs the wide bottom slot (About.scss .track).
    {
      id: "up",
      // Names, not a count: the Open source page lists them.
      value: upstreamLeads.join(" · "),
      text: true,
      // Projects, not PRs: Argo CD has two merged PRs.
      label: `and ${
        new Set(prs.map(pr => pr.project)).size - upstreamLeads.length
      } more projects with my fixes merged upstream`,
      href: "/open-source/"
    }
  ]
};

// Title and description per page: the page head (scripts/prerender.js) and
// document.title on client-side navigation (src/containers/Main.js).
const seoPages = {
  about: {
    title: "Harshit Nagila | DevOps & Cloud Infrastructure Engineer",
    description:
      "Harshit Nagila, DevOps & Cloud Infrastructure Engineer: Azure and AWS platforms, Terraform, DevSecOps, and Kubernetes tools such as an Argo Rollouts plugin."
  },
  projects: {
    title: "Kubernetes, Argo CD and Azure DevOps tools | Harshit Nagila",
    description:
      "DevOps tools with measured results: Argo Rollouts, Argo CD, KEDA, HPA and VPA autoscaling, cosign admission, KQL migration, Azure what-if and LiteLLM."
  },
  "open-source": {
    title: "Upstream fixes in Argo CD, tflint, stern | Harshit Nagila",
    description:
      "Pull requests Harshit Nagila has had merged upstream: Argo CD, tflint, stern, cdk-from-cfn, Docker official images, docker-mailserver, reviewdog and more."
  },
  resume: {
    title: "Experience, skills and certifications | Harshit Nagila",
    description:
      "Harshit Nagila's experience on Azure and AWS: 29 container apps across dev, QA and prod, 85+ Terraform resources per environment, education and certifications."
  },
  blog: {
    title: "Writing: canary statistics, Terraform drift | Harshit Nagila",
    description:
      "Articles by Harshit Nagila on what he builds and measures: canary statistics, Terraform drift, chaos testing and policy as code, with the numbers and limits."
  },
  contact: {
    title: "Contact | Harshit Nagila",
    description:
      "Reach Harshit Nagila by email, or find him on GitHub, LinkedIn and Medium, with coding practice on LeetCode, HackerRank and CodeChef."
  },
  terminal: {
    title: "Terminal | Harshit Nagila",
    description: "Harshit Nagila's portfolio as a terminal."
  }
};

export {
  greeting,
  socialMediaLinks,
  skillsSection,
  educationInfo,
  techStack,
  workExperiences,
  bigProjects,
  achievementSection,
  blogSection,
  articles,
  contactInfo,
  resumeSection,
  trackRecord,
  releases,
  upstreamContributions,
  seoPages,
  analytics
};
