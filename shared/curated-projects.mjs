/**
 * Hand-curated, resume-verified presentation details for Ganesh BM's projects.
 * Merged onto live GitHub repository data by the Netlify Function and the build script.
 * Every claim below is sourced from the resume, the repository README, or the live demo.
 */
export const GITHUB_USERNAME = "Waada-arch";
export const PORTFOLIO_REPO_NAMES = ["portfolio", "ganesh-portfolio", "ganeshbm-portfolio", "ganesh-bm-portfolio", "ganesh-bm"];

export const CURATED_PROJECTS = {
  "traffic-signal-analyzer-with-3d-design": {
    title: "TrafficSense AI",
    subtitle: "Intelligent vehicle density & traffic monitoring platform",
    category: "Computer Vision · Smart City",
    year: "2025 — 2026",
    description:
      "A smart-city traffic intelligence platform that turns a single road image into vehicle counts, Passenger Car Unit density, congestion classification and thermal heatmaps — wrapped in a 3D operations console.",
    highlights: [
      "YOLO-based detection of cars, bikes, buses and trucks with bounding boxes, confidence scores and non-maximum suppression",
      "PCU-weighted density scoring with Low, Medium and High congestion thresholds plus advisory alerts",
      "Gaussian-kernel thermal heatmaps, Recharts analytics and a persistent SQLite telemetry store",
      "A 3D smart-city landing experience paired with a FastAPI computer-vision backend"
    ],
    tech: ["Next.js", "TypeScript", "Three.js", "FastAPI", "YOLOv8", "OpenCV", "SQLite"],
    cover: "/projects/trafficsense-cover.webp",
    coverPosition: "center top",
    gallery: [
      {
        src: "/projects/trafficsense-dashboard.webp",
        alt: "TrafficSense AI operations dashboard showing vehicle counts, PCU density and YOLO detection bounding boxes"
      }
    ],
    demo: "https://trafficsense-ai-lime.vercel.app",
    demoLabel: "Live demo",
    accent: "#2ee6d6",
    featured: true,
    order: 1
  },
  "flying-villa": {
    title: "Flying AI Learning Villa",
    subtitle: "3D learning environment with an AI support analyst",
    category: "EdTech · 3D Web · AI",
    year: "2025 — 2026",
    description:
      "An interactive online learning academy built around a 3D flying-villa experience — complete with courses, progress tracking, certificates, an admin analytics view and an AI-assisted support ticket analyzer.",
    highlights: [
      "Immersive 3D flying villa and course experience with a cinematic entrance sequence",
      "Student dashboard with course progress, certificate generation and an admin analytics view",
      "AI support ticket analyzer with an optional OpenAI-compatible provider and a local keyword-based fallback",
      "Firebase authentication and data services, with a zero-config local demo mode"
    ],
    tech: ["Next.js", "TypeScript", "Three.js", "Firebase", "AI Support Analyzer"],
    cover: "/projects/flying-villa-cover.webp",
    coverPosition: "center center",
    gallery: [
      {
        src: "/projects/flying-villa-interior.webp",
        alt: "Cinematic interior of the Flying AI Learning Villa with carved wooden doors and a chandelier"
      }
    ],
    demo: "https://flying-villa-vehiclehub.netlify.app",
    demoLabel: "Live demo",
    accent: "#ff6b3d",
    featured: true,
    order: 2
  },
  bio_verse: {
    title: "Bioverse Nexus",
    subtitle: "Generative hybrid-organism laboratory",
    category: "Generative AI · Django",
    year: "2026",
    description:
      "A Django-based educational platform for exploring, combining and evaluating fictional organisms — generating hybrid traits, benefit and risk summaries, and optional AI artwork.",
    highlights: [
      "Role-based registration for scientists, governance members and players",
      "Species dataset browsing with hybrid simulation, combined traits and risk summaries",
      "AI-generated hybrid details through OpenRouter and artwork through Magic Hour",
      "Django admin, SQLite persistence and an OpenAI-SDK + Magic Hour integration layer"
    ],
    tech: ["Python", "Django", "SQLite", "OpenRouter", "Magic Hour SDK", "Pillow"],
    cover: "/projects/bioverse-cover.svg",
    coverPosition: "center center",
    gallery: [],
    demo: "https://bio-verse-293.netlify.app",
    demoLabel: "Live preview",
    accent: "#54e6b1",
    featured: true,
    order: 3
  },
  "VehicleHub-Smart-Vehicle-and-Driver-Management-Platform": {
    title: "VehicleHub",
    subtitle: "Smart vehicle & driver management platform",
    category: "Django · Full-stack Web",
    year: "2024 — 2026",
    description:
      "A Django web application that connects customers with vehicles and registered drivers — replacing scattered information with one organised platform for inquiries, driver registration, availability and contact messages.",
    highlights: [
      "User inquiry and contact forms that capture visitor details and messages",
      "Driver registration storing identity, vehicle, licence and availability information",
      "Vehicle and driver directory with availability tracking and Django admin management",
      "Responsive server-rendered interface built with Django templates, HTML and CSS"
    ],
    tech: ["Python", "Django", "SQLite", "HTML", "CSS"],
    cover: "/projects/vehiclehub-cover.webp",
    coverPosition: "center top",
    gallery: [],
    demo: null,
    demoLabel: null,
    accent: "#ffb347",
    featured: false,
    order: 0
  },
  house_Predicting: {
    title: "House Price Prediction",
    subtitle: "Regression modelling on housing data",
    category: "Machine Learning · Data Science",
    year: "2025",
    description:
      "A machine-learning project that predicts house prices from location, area and amenity features — covering data preparation, feature selection, exploratory analysis and regression model tuning.",
    highlights: [
      "Data cleaning, feature selection and exploratory data analysis to improve data quality",
      "Multiple regression models trained and optimised through hyperparameter tuning",
      "Visual analysis with Matplotlib and Seaborn to communicate pricing patterns",
      "Delivered as a reproducible Jupyter Notebook workflow"
    ],
    tech: ["Python", "Scikit-learn", "Pandas", "NumPy", "Matplotlib", "Seaborn"],
    cover: "/projects/house-price-cover.svg",
    coverPosition: "center center",
    gallery: [],
    demo: null,
    demoLabel: null,
    accent: "#ff5a2c",
    featured: false,
    order: 0
  }
};
