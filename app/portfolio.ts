export const email = "vigneshdev1309@gmail.com";
export const github = "https://github.com/0x0906";
export const linkedin = "https://linkedin.com/in/vignesh-m-15a024369";

export const projects = [
  {
    name: "TrimURL",
    description: "A URL shortener with password protection, expiring links and click analytics. I added an LRU cache to speed up repeat redirects.",
    tools: ["TypeScript", "Node.js", "Express.js", "PostgreSQL", "JWT", "bcryptjs"],
    details: [
      "I built 19 REST endpoints for creating links, managing accounts and tracking clicks. Click tracking runs after the redirect so visitors don’t have to wait.",
      "A 500-entry LRU cache speeds up repeat lookups. Changing, deleting or using a one-time link clears its cache entry.",
      "I stored refresh tokens and device details in PostgreSQL so people can revoke individual sessions.",
    ],
    source: github + "/url-shortner",
    demo: "https://trimurl-0906.vercel.app",
  },
  {
    name: "Portfolify",
    description: "A portfolio builder that keeps drafts private. I built the publishing flow so edits only go live when the author publishes a new version.",
    tools: ["TypeScript", "Node.js", "Express.js", "PostgreSQL", "Drizzle ORM", "Better Auth", "Vitest", "Supertest"],
    details: [
      "I designed 16 related PostgreSQL tables with Drizzle ORM and protected 17 portfolio endpoints with authentication and email verification.",
      "I built the publishing flow, including reserved username checks, saved snapshots and server-side page rendering with HTML escaping and URL validation.",
      "I wrote five integration tests covering API health, authentication, reserved usernames, missing pages and cache headers.",
    ],
    source: github + "/portfolify",
    demo: "https://client-kappa-eosin-30.vercel.app",
  },
];

export const quotes = [
  { text: "Hard work is worthless for those that don't believe in themselves.", author: "Naruto Uzumaki", source: "Naruto" },
  { text: "If you don't like your destiny, don't accept it. Instead, have the courage to change it.", author: "Naruto Uzumaki", source: "Naruto" },
  { text: "Growth occurs when one goes beyond one's limits.", author: "Itachi Uchiha", source: "Naruto" },
  { text: "Those who forgive themselves, and accept their true nature — they are the strong ones.", author: "Itachi Uchiha", source: "Naruto" },
  { text: "If you don't take risks, you can't create a future.", author: "Monkey D. Luffy", source: "One Piece" },
  { text: "When the world shoves you around, you just gotta stand up and shove back.", author: "Roronoa Zoro", source: "One Piece" },
  { text: "If you win, you live. If you lose, you die. If you don't fight, you can't win.", author: "Eren Yeager", source: "Attack on Titan" },
  { text: "A person who cannot sacrifice anything, can change nothing.", author: "Armin Arlert", source: "Attack on Titan" },
  { text: "Surpass your limits. Right here, right now.", author: "Yami Sukehiro", source: "Black Clover" },
  { text: "A dream is only a dream until you decide to make it real.", author: "All Might", source: "My Hero Academia" },
];

export const skills = {
  Languages: ["TypeScript", "JavaScript", "SQL", "Python", "Java"],
  Backend: ["Node.js", "Express", "REST APIs", "Zod", "JWT", "Better Auth"],
  Databases: ["PostgreSQL", "Drizzle ORM", "Indexing", "LRU caching"],
  Tools: ["Vitest", "Supertest", "Git", "Docker", "Linux", "Bash", "Vercel", "Render"],
  "AI tools": ["ChatGPT", "Claude", "Gemini", "Codex", "Antigravity", "Ollama"],
};

export const training = [
  {
    title: "Mobile Application Developer Intern",
    place: "Sharpened Mind Tech & Solutions",
    date: "Sep – Oct 2025",
    description: "I built two responsive screens with JavaScript, HTML and CSS and took part in code reviews on a four-person team.",
  },
  {
    title: "Python Developer Trainee",
    place: "Elysium Technologies",
    date: "Nov – Dec 2022",
    description: "I wrote more than ten console programs to practice object-oriented programming, data structures and file handling.",
  },
];

export const degrees = [
  { title: "Master of Computer Applications", place: "Madurai Kamaraj University", date: "Jun 2026" },
  { title: "B.Sc. in Computer Science", place: "Mannar Thirumalai Naicker College", date: "Nov 2023" },
];

export const certificates = [
  { title: "Node.js (Intermediate)", issuer: "HackerRank", url: "https://www.hackerrank.com/certificates/604ffd832bb1" },
  { title: "REST API (Intermediate)", issuer: "HackerRank", url: "https://www.hackerrank.com/certificates/3bcf67a60396" },
  { title: "Software Engineer", issuer: "HackerRank", url: "https://www.hackerrank.com/certificates/532e55fbf7ea" },
  { title: "Legacy Full Stack", issuer: "freeCodeCamp", url: "https://www.freecodecamp.org/certification/fcc-b084c30b-bd14-4238-9275-d29d24c92f60/full-stack" },
];
