export type SceneId =
  | "howrah-station"
  | "howrah-bridge"
  | "new-market"
  | "eden-gardens"
  | "maidan"
  | "victoria-memorial"
  | "durga-puja-pandal";

export interface JourneySceneMeta {
  index: string;
  id: SceneId;
  title: string;
  bengaliTitle: string;
  locationLabel: string;
  scrollStart: number;
  scrollEnd: number;
  /** Narrow arrival window where the location card pops into view */
  panelStart: number;
  panelEnd: number;
  anchorProgress: number;
  transitHint: string;
  headline: string;
  subheading: string;
  atmosphere: string;
}

export interface MarketStallCategory {
  id: string;
  stallNumber: string;
  title: string;
  bengaliSign: string;
  subtitle: string;
  accentHex: string;
  skills: string[];
}

export interface EdenEngineeringPillar {
  id: string;
  title: string;
  code: string;
  summary: string;
  items: string[];
}

export const JOURNEY_SCENES: JourneySceneMeta[] = [
  {
    index: "01",
    id: "howrah-station",
    title: "The Arrival",
    bengaliTitle: "হাওড়া স্টেশন",
    locationLabel: "Howrah Railway Station",
    scrollStart: 0.0,
    scrollEnd: 0.12,
    panelStart: 0.0,
    panelEnd: 0.055,
    anchorProgress: 0.0,
    transitHint: "Stepping onto Howrah Platform toward the Ambassador Taxi stand…",
    headline: "SHUBHO KOLKATA.",
    subheading: "AN IMMERSIVE JOURNEY THROUGH MY WORLD.",
    atmosphere: "Arriving express train, red-brick arched terminus, platform lamps",
  },
  {
    index: "02",
    id: "howrah-bridge",
    title: "The Crossing",
    bengaliTitle: "রবীন্দ্র সেতু",
    locationLabel: "Howrah Bridge • Hooghly River",
    scrollStart: 0.12,
    scrollEnd: 0.26,
    panelStart: 0.165,
    panelEnd: 0.245,
    anchorProgress: 0.20,
    transitHint: "Boarding the Yellow Ambassador Taxi & climbing onto Howrah Bridge…",
    headline: "Every journey begins with curiosity.",
    subheading: "Mine begins with building technology.",
    atmosphere: "Illuminated cantilever steel trusses above the shimmering Hooghly",
  },
  {
    index: "03",
    id: "new-market",
    title: "Festive Streets",
    bengaliTitle: "নিউ মার্কেট",
    locationLabel: "New Market & Central Kolkata",
    scrollStart: 0.26,
    scrollEnd: 0.42,
    panelStart: 0.305,
    panelEnd: 0.40,
    anchorProgress: 0.35,
    transitHint: "Cruising beneath Puja toran gates into New Market…",
    headline: "WHERE TRADITION MEETS CRAFT.",
    subheading: "Six festive market stalls — six engineering disciplines.",
    atmosphere: "Chandannagar light gates, tram tracks, tuni light curtains",
  },
  {
    index: "04",
    id: "eden-gardens",
    title: "The Engineering Playground",
    bengaliTitle: "ইডেন গার্ডেন্স",
    locationLabel: "Eden Gardens Stadium",
    scrollStart: 0.42,
    scrollEnd: 0.56,
    panelStart: 0.465,
    panelEnd: 0.545,
    anchorProgress: 0.50,
    transitHint: "Turning along the stadium boulevard toward Eden Gardens…",
    headline: "ENGINEERED TO PERFORM.",
    subheading: "Systems built for scale, clarity, and resilience under floodlights.",
    atmosphere: "Towering floodlights, manicured cricket oval, night crowd glow",
  },
  {
    index: "05",
    id: "maidan",
    title: "The Space for Ideas",
    bengaliTitle: "কলকাতা ময়দান",
    locationLabel: "Kolkata Maidan",
    scrollStart: 0.56,
    scrollEnd: 0.72,
    panelStart: 0.605,
    panelEnd: 0.70,
    anchorProgress: 0.65,
    transitHint: "Leaving the bustle behind and gliding into open Kolkata Maidan…",
    headline: "IDEAS NEED SPACE TO GROW.",
    subheading: "Selected AI, RAG, Machine Learning, and Distributed Systems work.",
    atmosphere: "Banyan canopies, open emerald lawns, Victoria dome ahead",
  },
  {
    index: "06",
    id: "victoria-memorial",
    title: "The Milestones",
    bengaliTitle: "ভিক্টোরিয়া মেমোরিয়াল",
    locationLabel: "Victoria Memorial",
    scrollStart: 0.72,
    scrollEnd: 0.86,
    panelStart: 0.765,
    panelEnd: 0.845,
    anchorProgress: 0.80,
    transitHint: "Approaching Queen's Way and the marble domes of Victoria Memorial…",
    headline: "BUILT THROUGH CURIOSITY. SHAPED BY EXPERIENCE.",
    subheading: "Industry internships, technical leadership, and hackathon honors.",
    atmosphere: "Makrana white marble, reflecting pool, golden-to-blue hour glow",
  },
  {
    index: "07",
    id: "durga-puja-pandal",
    title: "The Grand Finale",
    bengaliTitle: "শারদোৎসব প্যান্ডেল",
    locationLabel: "Durga Puja Pandal",
    scrollStart: 0.86,
    scrollEnd: 1.0,
    panelStart: 0.915,
    panelEnd: 1.0,
    anchorProgress: 0.96,
    transitHint: "Following the sound of dhaak toward the illuminated Pandal courtyard…",
    headline: "EVERY JOURNEY LEADS TO A NEW BEGINNING.",
    subheading: "Let's build something meaningful together.",
    atmosphere: "Sacred chala pandal, glowing Chandannagar lights, dhunuchi embers",
  },
];

export const MARKET_STALLS: MarketStallCategory[] = [
  {
    id: "backend-engineering",
    stallNumber: "STALL 01",
    title: "Backend Engineering",
    bengaliSign: "ব্যাকএন্ড প্রকৌশল",
    subtitle: "APIs, Event Streams & Service Orchestration",
    accentHex: "#E9A84B",
    skills: [
      "Python",
      "Java",
      "Node.js",
      "Express.js",
      "Flask",
      "REST APIs",
      "gRPC",
      "Apache Kafka",
      "Microservices",
    ],
  },
  {
    id: "artificial-intelligence",
    stallNumber: "STALL 02",
    title: "Artificial Intelligence",
    bengaliSign: "কৃত্রিম বুদ্ধিমত্তা",
    subtitle: "Generative AI, RAG & Evaluation Pipelines",
    accentHex: "#C6A36A",
    skills: [
      "Generative AI",
      "LLMs",
      "RAG",
      "LangChain",
      "OpenAI GPT-4o",
      "Google Gemini",
      "Prompt Engineering",
      "Hallucination Evaluation",
    ],
  },
  {
    id: "machine-learning",
    stallNumber: "STALL 03",
    title: "Machine Learning",
    bengaliSign: "মেশিন লার্নিং",
    subtitle: "Retrieval, Ranking, NLP & Computer Vision",
    accentHex: "#E9A84B",
    skills: [
      "Scikit-learn",
      "Hugging Face",
      "PyTorch",
      "OpenCV",
      "TF-IDF",
      "KNN",
      "Cosine Similarity",
      "Semantic Search",
    ],
  },
  {
    id: "cloud-devops",
    stallNumber: "STALL 04",
    title: "Cloud & DevOps",
    bengaliSign: "ক্লাউড ও পরিকাঠামো",
    subtitle: "Containers, Pipelines & Cloud Delivery",
    accentHex: "#C6A36A",
    skills: [
      "AWS",
      "Docker",
      "GitHub Actions",
      "CI/CD",
      "Vercel",
      "Render",
      "Git",
    ],
  },
  {
    id: "database-engineering",
    stallNumber: "STALL 05",
    title: "Database Engineering",
    bengaliSign: "ডেটাবেস আর্কিটেকচার",
    subtitle: "Relational, Document, Search & Vector Stores",
    accentHex: "#E9A84B",
    skills: [
      "PostgreSQL",
      "MongoDB",
      "Drizzle ORM",
      "OpenSearch",
      "SQL",
      "Schema Design",
      "Migrations",
      "Vector Search",
    ],
  },
  {
    id: "fullstack-development",
    stallNumber: "STALL 06",
    title: "Full-Stack Development",
    bengaliSign: "ফুল-স্ট্যাক ওয়েব",
    subtitle: "Interactive Interfaces & Type-Safe Apps",
    accentHex: "#C6A36A",
    skills: [
      "JavaScript",
      "TypeScript",
      "React.js",
      "Next.js",
      "Tailwind CSS",
      "Three.js",
      "C",
    ],
  },
];

export const EDEN_PILLARS: EdenEngineeringPillar[] = [
  {
    id: "backend",
    title: "Backend Engineering",
    code: "SECTOR // 01",
    summary:
      "Resilient service boundaries, high-throughput RPC contracts, and decoupled asynchronous workflows.",
    items: [
      "REST API Design",
      "gRPC",
      "Microservices",
      "Monolithic Architecture",
      "Authentication and Authorization",
      "Distributed Systems",
      "Event-Driven Architecture",
    ],
  },
  {
    id: "databases",
    title: "Databases",
    code: "SECTOR // 02",
    summary:
      "Coordinated schema evolution, relational integrity, hybrid search indices, and vector retrieval.",
    items: [
      "PostgreSQL",
      "MongoDB",
      "Drizzle ORM",
      "Database Schema Design",
      "Vector Search",
    ],
  },
  {
    id: "aiml",
    title: "AI / ML",
    code: "SECTOR // 03",
    summary:
      "Grounded retrieval-augmented generation, embedding pipelines, ranking models, and computer vision.",
    items: [
      "Retrieval-Augmented Generation",
      "LLM Integration",
      "Embeddings",
      "Semantic Search",
      "Machine Learning",
      "Computer Vision",
    ],
  },
  {
    id: "infrastructure",
    title: "Infrastructure",
    code: "SECTOR // 04",
    summary:
      "Reproducible container builds, automated test/release gates, and multi-target cloud deployment.",
    items: [
      "Docker",
      "GitHub Actions",
      "CI/CD",
      "AWS",
      "Vercel",
      "Render",
    ],
  },
];

export const MARKET_STALL_COORDS: Record<
  string,
  { x: number; z: number; rotY: number; camOffsetX: number }
> = {
  "backend-engineering": { x: -3.4, z: -166, rotY: Math.PI / 2, camOffsetX: 5.2 },
  "artificial-intelligence": { x: 12.2, z: -172, rotY: -Math.PI / 2, camOffsetX: -5.2 },
  "machine-learning": { x: -2.6, z: -182, rotY: Math.PI / 2, camOffsetX: 5.2 },
  "cloud-devops": { x: 12.8, z: -188, rotY: -Math.PI / 2, camOffsetX: -5.2 },
  "database-engineering": { x: -2.4, z: -198, rotY: Math.PI / 2, camOffsetX: 5.2 },
  "fullstack-development": { x: 11.8, z: -206, rotY: -Math.PI / 2, camOffsetX: -5.2 },
};

export function getSceneAtProgress(progress: number): JourneySceneMeta {
  const clamped = Math.max(0, Math.min(1, progress));
  for (let i = JOURNEY_SCENES.length - 1; i >= 0; i--) {
    if (clamped >= JOURNEY_SCENES[i].scrollStart) {
      return JOURNEY_SCENES[i];
    }
  }
  return JOURNEY_SCENES[0];
}
