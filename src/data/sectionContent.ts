export const sectionContent = {
  fallback: {
    title: 'Section unavailable.',
    description: 'This section is not available.',
  },
  about: {
    highlights: ['UWaterloo CS [1A]', 'Software Engineer @ Oro', '2.1k followers'],
    socialHandle: '@wajeehalam._',
    internshipMessage: 'Seeking Summer 2027 Internship Opportunities',
  },
  experience: {
    title: 'Experience',
    roles: [
      ['JUL 2026 — PRESENT', 'Software Engineer · Oro'],
      ['DEC 2024 — MAR 2025', 'Full Stack Developer · SproutHacks'],
      ['JUN 2025 — AUG 2026', 'Coding Instructor · University of Toronto'],
      ['JUN 2024 — SEP 2024', 'Machine Learning Intern · STEMAway'],
    ],
    resumeLabel: 'View resume ↗',
  },
  impact: {
    title: 'Impact, measured in outcomes.',
    metrics: [
      ['300+', 'students taught to code'],
      ['3', 'SWE internships'],
      ['~$100K+', 'in scholarships earned'],
      ['1,500+', 'hours building with code'],
    ],
  },
  projects: {
    title: 'Things I’m building.',
    items: [
      {
        name: 'Oro',
        detail: 'AI fashion stylist (4k+ downloads)',
        url: 'https://www.buildingoro.ca/',
        description: 'Personalized outfit discovery and styling with AI.',
        technologies: 'Python · FastAPI · TypeScript · React Native · Node.js · PostgreSQL · Supabase',
      },
      {
        name: 'ClipRank',
        detail: 'scaling to 1M+ insta followers',
        url: 'https://github.com/wajeeh-alam/cliprank/',
        description: 'Ranks video clips by learning my taste from A/B swipes: 72% accuracy on unseen clips, 150k to 350k monthly views.',
        technologies: 'Python · FastAPI · Scikit-learn · Whisper · CLIP · FFmpeg · SQLite',
      },
      {
        name: 'VeloCity',
        detail: '',
        url: 'https://github.com/wajeeh-alam/VeloCity/',
        description: 'Trained a random forest model in Python using 754 GIS observations, improving prediction by 39%.',
        technologies: 'Python (Scikit-learn, Pandas, NumPy) · React · TypeScript · Vite',
      },
      {
        name: 'OhMyDiff',
        detail: 'moddable Codex runtime',
        url: 'https://www.ohmydiff.me',
        description: 'Modular LLM harness built by patching Codex in Rust; custom mods cut agent costs 25% and input tokens 29% on SWE-bench Verified.',
        technologies: 'Rust · TypeScript · Tokio · Serde · Python',
      },
      {
        name: 'Goose',
        detail: 'HackAI award winner 🏆',
        url: 'https://github.com/wajeeh-alam/goose/',
        description: 'Social discovery platform where 3 parallel AI research agents match you with relevant second-degree connections.',
        technologies: 'TypeScript · Next.js · PostgreSQL · Supabase · Zod',
      },
    ],
  },
  skills: {
    title: 'My toolkit.',
    groups: [
      ['Languages', 'TypeScript · JavaScript · HTML/CSS · Python · Rust · Swift · Ruby · Lua · C++'],
      ['Frameworks & data', 'React · React Native · Node.js · Express · FastAPI · PyTorch · SwiftUI · SpriteKit · SQL/PostgreSQL · Redis · MongoDB · Firebase'],
      ['Cloud & workflow', 'AWS · Terraform · Docker · Git · GitHub Actions · CI/CD pipelines · Xcode'],
    ],
  },
  contact: {
    title: 'Let’s make something memorable.',
    links: [
      ['LinkedIn', 'linkedin.com/in/wajeeh-alam', 'https://www.linkedin.com/in/wajeeh-alam'],
      ['GitHub', 'github.com/wajeeh-alam', 'https://github.com/wajeeh-alam'],
      ['Phone', '+1 (647) 285-7970', 'tel:+16472857970'],
      ['Email', 'wajeeh.alam@uwaterloo.ca', 'mailto:wajeeh.alam@uwaterloo.ca'],
      ['Instagram', '@wajeehalam._', 'https://www.instagram.com/wajeehalam._/'],
    ],
  },
  awardsInterests: {
    title: 'Beyond the build.',
    awards: [
      'Award winner · HackAI Toronto',
      'Top 4 / 60 · GenZCanHack',
      'Queen’s Chancellor Scholarship · $48K+',
      'John & Karen Wetmore Scholarship · UWaterloo',
      'President’s Scholarship of Distinction · UWaterloo',
    ],
    interests: ['Dragon Ball Z & anime', 'Pop & hip-hop music', 'Weightlifting & powerlifting', 'Personal finance', 'Long walks'],
  },
} as const
