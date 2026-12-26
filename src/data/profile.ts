import type { AgentStep, Job, NavItem, SkillGroup } from "../types";

/**
 * Single source of truth for résumé content.
 * Everything here is taken from Ganesh BM's résumé (Ganesh_BM_Resume_Updated (2).pdf),
 * his public GitHub repositories and verified live demos. Nothing is invented.
 */

export const IDENTITY = {
  name: "Ganesh BM",
  firstName: "Ganesh",
  lastName: "BM",
  titlePrimary: "Creative AI/ML Engineer",
  titleSecondary: "AI Agent Developer",
  location: "Karnataka, India",
  timezone: "IST · UTC+5:30",
  email: "ganeshagbm24@gmail.com",
  phone: "+91 99004 79423",
  phoneHref: "tel:+919900479423",
  linkedin: "https://www.linkedin.com/in/ganeshgbm",
  linkedinLabel: "linkedin.com/in/ganeshgbm",
  github: "https://github.com/Waada-arch",
  githubLabel: "github.com/Waada-arch",
  resume: "/resume/Ganesh_BM_Resume.pdf",
  intro:
    "I build intelligent systems that turn messy data into dependable decisions — Python automation, applied machine learning, LLM-powered agents and workflows that ship.",
  summaryShort:
    "Creative AI/ML Engineer and AI Agent Developer with an MCA from Visvesvaraya Technological University, working where applied machine learning, generative AI and automation meet.",
  aboutParagraphs: [
    "I'm Ganesh BM, a Creative AI/ML Engineer and AI Agent Developer with a Master of Computer Applications from Visvesvaraya Technological University. My work sits where applied machine learning, generative AI and automation meet — from Python bots and SQL pipelines to LLM-powered agents and retrieval-augmented workflows.",
    "As an AI Automation & SQL Developer at Mindful Automation, I develop Python automation, Intelligent Document Processing workflows and SQL data processes that reduce manual operations across client projects. Before that, I worked on dataset engineering, predictive modelling and Power BI dashboards through data science and ML internships at ZST Outsourcing Services and Dotch Endeavours.",
    "I care about the practical side of intelligence: clean data, observable pipelines, evaluated outputs and interfaces that make the result easy to trust."
  ]
};

export const NAV_ITEMS: NavItem[] = [
  { id: "top", label: "Home", index: "00" },
  { id: "about", label: "About Me", index: "01" },
  { id: "skills", label: "Technical Skills", index: "02" },
  { id: "ai-ml", label: "AI & Machine Learning", index: "03" },
  { id: "ai-agents", label: "AI Agent Development", index: "04" },
  { id: "experience", label: "Work Experience", index: "05" },
  { id: "work", label: "Featured Projects", index: "06" },
  { id: "github", label: "GitHub Projects", index: "07" },
  { id: "education", label: "Education", index: "08" },
  { id: "contact", label: "Contact Me", index: "09" }
];

export const HEADER_LINKS: NavItem[] = [
  { id: "about", label: "About", index: "01" },
  { id: "skills", label: "Skills", index: "02" },
  { id: "work", label: "Work", index: "06" },
  { id: "experience", label: "Experience", index: "05" },
  { id: "contact", label: "Contact", index: "09" }
];

export const MARQUEE_ITEMS = [
  "Applied Machine Learning",
  "LLM Agents",
  "Retrieval-Augmented Generation",
  "Python Automation",
  "Intelligent Document Processing",
  "SQL & Data Pipelines",
  "Power BI Dashboards",
  "AI Quality Engineering"
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: "languages-web",
    title: "Languages & Web Engineering",
    summary: "Full-stack web development with Python back ends and modern JavaScript front ends.",
    tags: [
      "Python", "SQL", "JavaScript", "HTML", "CSS", "Flutter", "C++", "C",
      "Django", "Flask", "Node.js", "React", "REST APIs", "MERN Stack", "Full-Stack Web Development"
    ]
  },
  {
    id: "ai-genai",
    title: "AI, ML & Generative AI",
    summary: "From classical machine learning and deep learning to LLM applications, agents and RAG.",
    tags: [
      "Generative AI", "Large Language Models (LLMs)", "LangChain", "CrewAI", "AutoGen", "AI Agents",
      "Retrieval-Augmented Generation (RAG)", "LLM Integration", "Prompt Engineering", "NLP", "Deep Learning",
      "TensorFlow", "PyTorch", "Scikit-learn", "Logistic Regression", "Support Vector Machine",
      "Decision Tree", "KNN"
    ]
  },
  {
    id: "data-bi",
    title: "Data, Analytics & BI",
    summary: "Turning raw data into clean datasets, clear models and decision-ready dashboards.",
    tags: [
      "Pandas", "NumPy", "Matplotlib", "SciPy", "Jupyter", "Power BI", "DAX", "Power Query", "Power Pivot",
      "Data Analysis", "Data Visualization", "Interactive Dashboards", "ETL", "Excel (VLOOKUP, HLOOKUP, Pivot Tables)"
    ]
  },
  {
    id: "testing",
    title: "AI Testing & Quality Engineering",
    summary: "Evaluating AI outputs and automating end-to-end checks so intelligent systems stay dependable.",
    tags: [
      "Playwright", "Pytest", "LLM Evaluation", "Prompt Testing", "RAG Evaluation", "AI Model Testing",
      "AI Response Validation", "Selenium WebDriver", "API Automation", "End-to-End Testing",
      "Regression Testing", "Functional Testing", "Postman"
    ]
  },
  {
    id: "automation",
    title: "Automation & Intelligent Document Processing",
    summary: "Workflow automation that removes manual operations: invoices, documents, files and reports.",
    tags: [
      "n8n", "Intelligent Document Processing (IDP)", "OCR", "AI Workflow Automation", "Robotic Process Automation (RPA)",
      "Document AI", "API Integration", "Data Extraction", "Workflow Optimization"
    ]
  },
  {
    id: "databases",
    title: "Databases",
    summary: "Relational modelling, query optimisation and document stores across the stack.",
    tags: ["MySQL", "PostgreSQL", "SQL Server", "SQLite", "MongoDB", "Firebase", "ETL"]
  },
  {
    id: "devops",
    title: "DevOps & Cloud",
    summary: "Shipping and operating projects with version control, containers and automated pipelines.",
    tags: ["CI/CD", "Docker", "Git", "GitHub", "GitHub Actions", "Linux", "Cloud Deployment", "Cloud Fundamentals", "Automated Deployment"]
  },
  {
    id: "security",
    title: "Cybersecurity & Ethical Hacking",
    summary: "A security-minded foundation: OWASP Top 10, vulnerability assessment and web application security.",
    tags: [
      "Ethical Hacking", "Cybersecurity Fundamentals", "OWASP Top 10", "Burp Suite", "Nmap", "Wireshark",
      "Network Security", "Vulnerability Assessment", "Penetration Testing Fundamentals",
      "Web Application Security", "SQL Injection", "Cross-Site Scripting (XSS)"
    ]
  },
  {
    id: "design",
    title: "UI/UX & Ways of Working",
    summary: "Interfaces designed with intent, delivered with clear communication and documentation.",
    tags: ["Figma", "Google Stitch", "Claude AI Design", "Problem Solving", "Effective Communication", "Logical Thinking", "Documentation", "Operations Planning", "Requirement Gathering", "Requirement Analysis"]
  }
];

export const ML_FOCUS = [
  {
    title: "Data engineering & EDA",
    description:
      "Cleaning, annotating and preprocessing datasets for training — semantic segmentation and object detection at ZST, feature selection and exploratory analysis on housing data.",
    tools: ["Pandas", "NumPy", "Matplotlib", "Seaborn"]
  },
  {
    title: "Predictive modelling",
    description:
      "Training and tuning classical algorithms and deep-learning frameworks, from regression and classification to NLP experiments.",
    tools: ["Scikit-learn", "TensorFlow", "PyTorch", "Logistic Regression", "SVM", "KNN"]
  },
  {
    title: "Evaluation & visual analytics",
    description:
      "Measuring model behaviour, comparing results and translating findings into dashboards and visual stories for business decisions.",
    tools: ["Power BI", "DAX", "Data Visualization", "AI Model Testing"]
  }
];

export const AGENT_STEPS: AgentStep[] = [
  {
    id: "plan",
    label: "Plan",
    title: "Plan — give the model a job description",
    description:
      "Every agent starts with a clear goal, bounded tools and explicit output structure. Prompt engineering keeps intent precise and testable.",
    tools: ["Prompt Engineering", "LLM Integration", "Structured outputs"],
    x: 50,
    y: 9
  },
  {
    id: "retrieve",
    label: "Retrieve",
    title: "Retrieve — ground answers in real context",
    description:
      "Retrieval-Augmented Generation pulls the right documents and data before the model speaks, while OCR and IDP turn unstructured files into usable context.",
    tools: ["RAG", "IDP", "OCR", "SQL"],
    x: 89,
    y: 41
  },
  {
    id: "act",
    label: "Act",
    title: "Act — turn reasoning into work",
    description:
      "Agents call APIs, trigger n8n workflows and run Python automation to move data, generate reports and complete multi-step tasks — with frameworks like LangChain, CrewAI and AutoGen.",
    tools: ["LangChain", "CrewAI", "AutoGen", "n8n", "REST APIs"],
    x: 76,
    y: 89
  },
  {
    id: "observe",
    label: "Observe",
    title: "Observe — check the work before people see it",
    description:
      "Responses are validated against expected behaviour: RAG evaluation, LLM evaluation and automated Pytest or Playwright checks catch drift before it becomes a problem.",
    tools: ["LLM Evaluation", "RAG Evaluation", "Pytest", "Playwright"],
    x: 24,
    y: 89
  },
  {
    id: "reflect",
    label: "Reflect",
    title: "Reflect — measure, tune, repeat",
    description:
      "Prompt testing and response validation feed the next iteration. The loop closes with an agent that is more reliable than the one that started it.",
    tools: ["Prompt Testing", "AI Response Validation", "LLM Evaluation"],
    x: 11,
    y: 41
  }
];

export const AGENT_CAPABILITIES = [
  {
    title: "Single & multi-agent workflows",
    description: "LLM assistants and collaborating agents orchestrated with LangChain, CrewAI and AutoGen.",
    tags: ["LangChain", "CrewAI", "AutoGen"]
  },
  {
    title: "RAG & grounded LLMs",
    description: "Retrieval pipelines that cite context from documents and databases instead of guessing.",
    tags: ["RAG", "LLM Integration", "Prompt Engineering"]
  },
  {
    title: "IDP & workflow automation",
    description: "Document-heavy operations automated with OCR, n8n workflows and Python bots.",
    tags: ["n8n", "IDP", "OCR", "Python"]
  }
];

export const JOBS: Job[] = [
  {
    company: "Mindful Automation (MiAu)",
    role: "AI Automation & SQL Developer",
    period: "Jan 2026 — Dec 2026",
    location: "Mysore, India",
    summary: "Python automation, intelligent document processing and SQL data engineering for client projects.",
    bullets: [
      "Developed and maintained Python-based automation solutions to streamline business processes and reduce manual operations across multiple client projects.",
      "Designed, developed and optimised SQL queries to extract, validate, transform and manage large datasets from relational databases.",
      "Implemented Intelligent Document Processing (IDP) workflows to automate invoice processing, data extraction, validation and reporting.",
      "Built and enhanced automation bots using Python, handling real-time data processing, file management, report generation and application interactions.",
      "Troubleshot automation workflows, identified data mismatches and application-level issues, and implemented fixes to improve process reliability.",
      "Collaborated with cross-functional teams to understand client requirements, test automation workflows and deliver accurate business outputs."
    ],
    tags: ["Python", "SQL", "IDP", "OCR", "Workflow Automation", "Reporting"]
  },
  {
    company: "ZST Outsourcing Services Private Limited",
    role: "Data Science & ML Intern",
    period: "Apr 2024 — Jan 2026",
    location: "Mysore, India · Remote / On-site",
    summary: "Dataset engineering, SQL data processing and predictive modelling for client projects.",
    bullets: [
      "Engineered high-quality datasets for machine-learning models through precise data annotation, including semantic segmentation and object detection.",
      "Developed and optimised complex SQL queries to extract, transform and manage large-scale relational databases for client projects.",
      "Implemented data preprocessing workflows using Python to ensure data integrity before model training.",
      "Collaborated on the development of predictive models, applying statistical techniques to identify patterns in annotated data."
    ],
    tags: ["Python", "SQL", "Data Annotation", "Segmentation", "Object Detection", "Predictive Modelling"]
  },
  {
    company: "Dotch Endeavours",
    role: "Data Science Intern",
    period: "Jan 2024 — Apr 2024",
    location: "Remote · India",
    summary: "Data analysis, predictive modelling and Power BI reporting alongside senior data scientists.",
    bullets: [
      "Assisted in cleaning and analysing large datasets to derive actionable insights for client projects.",
      "Built predictive models using Python libraries such as Pandas, NumPy, Scikit-learn and Matplotlib.",
      "Created interactive visualisations and dashboards using Power BI for business-intelligence reporting.",
      "Collaborated with senior data scientists to develop data pipelines and automate report generation."
    ],
    tags: ["Python", "Pandas", "Scikit-learn", "Power BI", "Data Pipelines"]
  }
];

export const EDUCATION = [
  {
    degree: "Master of Computer Applications (MCA)",
    field: "Computer Science & Engineering (CSE)",
    institution: "Visvesvaraya Technological University",
    location: "Karnataka, India",
    period: "2023 — 2025",
    grade: "8.69",
    gradeLabel: "CGPA",
    note: "Postgraduate coursework in advanced computing, software engineering and data-driven systems."
  },
  {
    degree: "Bachelor of Computer Applications (BCA)",
    field: "Computer Applications",
    institution: "Mangalore University",
    location: "Karnataka, India",
    period: "2020 — 2023",
    grade: "9.41",
    gradeLabel: "CGPA",
    note: "Undergraduate foundation in programming, databases, web development and computer science fundamentals."
  }
];

export const CERTIFICATIONS = [
  { title: "Data Science and AI/ML Internship Certificate", issuer: "Dotch Endeavours" },
  { title: "Data Science and Analysis", issuer: "MOOC Online Course" },
  { title: "Ethical Hacking", issuer: "VTU MOOC (Online)" }
];

export const ACHIEVEMENTS = [
  "Built and deployed multiple data science and web-based tools independently.",
  "Recognised for innovative project ideas during internal college hackathons.",
  "Successfully implemented real-time dashboards and visual analytics in Power BI."
];
