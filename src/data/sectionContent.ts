export const sectionContent = {
  fallback: {
    title: 'Section unavailable.',
    description: 'This section is not available.',
  },
  about: {
    followers: '2.2k followers',
    socialHandle: '@wajeehalam._',
    // true marks the words that stand out
    intro: [
      ['I’m an ', false], ['AI Research Engineer at Oak Lab', true], [' studying ', false], ['CS at UWaterloo', true], ['.', false],
    ],
  },
  experience: {
    title: 'Experience',
    current: [
      {
        company: 'Oak Lab', title: 'AI Research Engineer', date: 'Dec 2026 — Present', place: 'Toronto | Hybrid',
        detail: 'Self-learning models\u00a0🧠', logo: 'oak', url: 'https://oaklab.ai',
        more: ['Sequoia-backed', 'with Radical Ventures, Amplify and Flying Fish'],
      },
      {
        company: 'Oro', title: 'Software Engineer', date: 'Jul 2026 — Present', place: 'Waterloo | Hybrid',
        detail: 'Building the next SMS AI fashion stylist\u00a0💸', logo: 'oro', url: 'https://www.buildingoro.ca/',
        more: ['$20K in 2 weeks', 'Top 10 in Stan Launchpad, a $100K competition'],
      },
    ],
    earlier: [
      { company: 'SproutHacks', title: 'Full Stack Developer', date: 'Dec 2024 — Mar 2025', logo: 'sprouthacks', url: 'https://www.sprouthacks.ca/' },
      { company: 'University of Toronto', title: 'Coding Instructor', date: 'Jun 2025 — Aug 2026', logo: 'uoft', url: 'https://www.utoronto.ca/' },
      { company: 'STEMAway', title: 'Machine Learning Intern', date: 'Jun 2024 — Sep 2024', logo: 'stemaway', url: 'https://stemaway.com/' },
    ],
    resumeLabel: 'View resume ↗',
  },
  impact: {
    title: 'My 18 y/o stats',
    metrics: [
      ['~1,000', 'commits, all time'],
      ['3', 'SWE internships'],
      ['$150K', 'in scholarships'],
      ['1,500+', 'hours building with code'],
    ],
  },
  projects: {
    title: 'Things I’m building.',
    items: [
      {
        name: 'Oro',
        detail: 'AI fashion stylist (4k+ downloads, $20k in 2 weeks)',
        url: 'https://www.buildingoro.ca/',
        description: 'Personalized outfit discovery and styling with AI.',
        technologies: 'Python · FastAPI · TypeScript · React Native · Node.js · PostgreSQL · Supabase',
      },
      {
        name: 'OhMyDiff',
        detail: 'Moddable Codex runtime',
        url: 'https://www.ohmydiff.me',
        description: 'Modular LLM harness built by patching Codex in Rust; custom mods cut agent costs 25% and input tokens 29% on SWE-bench Verified.',
        technologies: 'Rust · TypeScript · Tokio · Serde · Python',
      },
      {
        name: 'Goose',
        detail: 'HackAI 🏆',
        url: 'https://github.com/wajeeh-alam/goose/',
        description: 'Social discovery platform where 3 parallel AI research agents match you with relevant second-degree connections.',
        technologies: 'TypeScript · Next.js · PostgreSQL · Supabase · Zod',
      },
      {
        name: 'drawOff',
        detail: 'Scaling to 1M+ visits',
        url: 'https://drawoff.up.railway.app',
        description: 'Two artists get the same prompt and 60 seconds, then the judges and a Gemini vision AI vote on the winner. Public matches are ranked with Elo.',
        technologies: 'TypeScript · React · Node.js · Express · Socket.IO · SQLite · Gemini',
      },
      {
        name: 'VeloCity',
        detail: 'General Catalyst Hacks',
        url: 'https://github.com/wajeeh-alam/VeloCity/',
        description: 'Trained a random forest model in Python using 754 GIS observations, improving prediction by 39%.',
        technologies: 'Python (Scikit-learn, Pandas, NumPy) · React · TypeScript · Vite',
      },
    ],
  },
  skills: {
    title: 'My toolkit.',
    groups: [
      ['Languages', 'TypeScript · JavaScript · HTML/CSS · Python · Rust · Swift · Ruby · Lua · C++'],
      ['Frameworks & data', 'React · React Native · Node.js · Express · FastAPI · PyTorch · SwiftUI · SpriteKit · SQL/PostgreSQL · Redis · MongoDB · Firebase'],
      ['Cloud & workflow', 'AWS · Terraform · Docker · Git · CI/CD · Xcode'],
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
      ['HackAI 🏆', 'AI Research Agents for Warm Outreach'],
      ['GenZCanHack', '4/60 (Ecobrowser Extension)'],
      ['5k+ across LinkedIn, Instagram', ''],
    ],
    interests: ['Dragon Ball Z/Anime', 'Any music except country', 'Powerlifting', 'Heavy traveller', 'Long walks'],
    creator: ['Content creation', 'https://www.instagram.com/wajeehalam._/'],
  },
} as const
