export type ActIcon = "lotus" | "spark" | "palace" | "plane";

export type StopDef = {
  id: "home" | "about" | "craft" | "record" | "work" | "contact";
  index: string;
  label: string;
  city: "Bengaluru" | "Mysuru";
  act: number;
  kicker: string;
  stripe: string[];
  subtitle: string;
  cam: [number, number, number];
  look: [number, number, number];
  avatar: [number, number, number];
  avatarFacing: number;
};

export type ActDef = {
  id: string;
  code: string;
  label: string;
  sub: string;
  stop: number;
  icon: ActIcon;
  city: string;
};

export const STOPS: StopDef[] = [
  {
    id: "home",
    index: "01",
    label: "Home",
    city: "Bengaluru",
    act: 0,
    kicker: "Bengaluru · 12.97°N 77.59°E",
    stripe: ["GANESH BM"],
    subtitle: "creative AI/ML engineer",
    cam: [2.2, 2.35, 17.5],
    look: [-1.8, 3.4, -26],
    avatar: [3.15, 0, 10.2],
    avatarFacing: Math.PI
  },
  {
    id: "about",
    index: "02",
    label: "About",
    city: "Bengaluru",
    act: 0,
    kicker: "Cubbon Garden · Bengaluru",
    stripe: ["Engineer,", "builder,", "curious mind"],
    subtitle: "about Ganesh BM",
    cam: [4.4, 2.35, -50],
    look: [-1.6, 2.3, -72],
    avatar: [-0.4, 0, -60.5],
    avatarFacing: Math.PI
  },
  {
    id: "craft",
    index: "03",
    label: "Craft",
    city: "Bengaluru",
    act: 1,
    kicker: "Tech corridor · Bengaluru",
    stripe: ["Tools for", "thinking machines"],
    subtitle: "skills · AI & ML · AI agents",
    cam: [4.6, 2.8, -92],
    look: [-1.4, 4.1, -122],
    avatar: [0.5, 0, -103],
    avatarFacing: Math.PI
  },
  {
    id: "record",
    index: "04",
    label: "Track record",
    city: "Mysuru",
    act: 2,
    kicker: "Palace gateway · Mysuru",
    stripe: ["Built in", "the real world"],
    subtitle: "experience · education",
    cam: [4.2, 2.45, -163],
    look: [-1.4, 3.4, -190],
    avatar: [0.2, 0, -174.5],
    avatarFacing: Math.PI
  },
  {
    id: "work",
    index: "05",
    label: "Work",
    city: "Mysuru",
    act: 2,
    kicker: "Mysore Palace forecourt · Mysuru",
    stripe: ["Selected", "work"],
    subtitle: "projects · live GitHub library",
    cam: [5.2, 2.9, -207],
    look: [-1.6, 4.7, -243],
    avatar: [0.4, 0, -219],
    avatarFacing: Math.PI
  },
  {
    id: "contact",
    index: "06",
    label: "Contact",
    city: "Mysuru",
    act: 3,
    kicker: "Rooftop at dusk · Mysuru",
    stripe: ["Let's build", "the next thing"],
    subtitle: "contact",
    cam: [4.0, 2.7, -300],
    look: [-1.8, 3.6, -334],
    avatar: [-0.2, 0, -309],
    avatarFacing: Math.PI
  }
];

export const ACTS: ActDef[] = [
  { id: "bengaluru", code: "BLR", label: "Bengaluru", sub: "Home · About", stop: 0, icon: "lotus", city: "Bengaluru" },
  { id: "craft", code: "CRF", label: "Craft", sub: "Skills · AI · Agents", stop: 2, icon: "spark", city: "Bengaluru" },
  { id: "mysuru", code: "MYS", label: "Mysuru", sub: "Track record · Work", stop: 3, icon: "palace", city: "Mysuru" },
  { id: "contact", code: "END", label: "Contact", sub: "Let's talk", stop: 5, icon: "plane", city: "Mysuru" }
];

/** A cinematic waypoint for the one transition that must swing around the palace. */
export const TRANSITION_WAYPOINTS: Record<string, [number, number, number]> = {
  "4-5": [34, 22, -266],
  "5-4": [34, 22, -266]
};

export const MENU_LINKS: { id: string; label: string; index: string }[] = [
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

export const PROOF_BADGES: { mark: string; lines: string[]; title: string }[] = [
  { mark: "AI", lines: ["CREATIVE", "AI/ML ENGINEER"], title: "Creative AI/ML Engineer" },
  { mark: "AG", lines: ["AI AGENT", "DEVELOPER"], title: "AI Agent Developer" },
  { mark: "05", lines: ["SHIPPED", "PROJECTS"], title: "Five shipped projects" },
  { mark: "03", lines: ["LIVE", "DEMOS"], title: "Three live demos" },
  { mark: "MCA", lines: ["VTU · 2025", "8.69 CGPA"], title: "MCA, Visvesvaraya Technological University" }
];
