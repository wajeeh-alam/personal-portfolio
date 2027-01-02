// Your life story, oldest first. Seven sagas = seven Dragon Balls on the page.
// Edit freely: anything in [brackets] is a placeholder for you to fill in.
// When something new happens, add a moment to the latest saga (or a new saga),
// then run `npm run send-update` to email subscribers.

export type LifeMoment = {
  date: string
  title: string
  body: string
}

export type LifeSaga = {
  id: string
  saga: string
  years: string
  summary: string
  moments: LifeMoment[]
}

export const lifeStory = {
  intro: {
    eyebrow: 'LIFE STORY',
    title: 'From day one to now.',
    description: 'Every chapter so far, from the very beginning. When something new happens, I add it here and send a short note to everyone subscribed.',
  },
  sagas: [
    {
      id: 'origin',
      saga: 'Origin Saga',
      years: '2008',
      summary: 'Where it all started.',
      moments: [
        { date: 'Nov. 3, 2008', title: 'Born in Toronto, Ontario', body: 'Apparently I was a quiet baby?! Well... that didn\'t last too long...' },
      ],
    },
    {
      id: 'kid',
      saga: 'Kid Saga',
      years: '2009-2016',
      summary: 'Cartoons, games and first obsessions.',
      moments: [
        { date: '2010', title: 'Chilled', body: 'Was probably learning English and Bengali... and how to use the toilet' },
        { date: '2011', title: 'Reading', body: 'Started reading \'The Cat in the Hat\' and \'Clifford the Big Red Dog\' when I was 3.' },
        { date: '2014', title: 'First time watching Dragon Ball Z', body: 'A construction guy in my house said I reminded him of his son and that his son often watched DBZ. And so. I started.' },
        { date: '2015', title: 'Became a gamer', body: 'Started playing Minecraft a LOT and Balloons TD Battles. Also League of Legends on the family PC.' },
      ],
    },
    {
      id: 'training',
      saga: 'Training Saga',
      years: '2015-2018',
      summary: 'Writing the first lines of code.',
      moments: [
        { date: '2015', title: 'Stopped being a dummy', body: 'Started doing well in school and found out I really like Math.' },
        { date: '2016', title: 'Python!?', body: 'Learned how to make Hangman in Python from my brother @ AMD (tears were shed). Then didn\'t touch code for a while.' },
      ],
    },
    {
      id: 'childhook-peak',
      saga: 'Childhood Peak Saga',
      years: '2019-2023',
      summary: 'Played lots. Slept lots. Travelled lots.',
      moments: [
        { date: '2019-2023', title: 'Went on family/friend trips', body: 'Travelled to over 40 countries over these years.' },
        { date: '2020-2022', title: 'Chud Era', body: 'Was \'chuddy\' and have 0 regrets. SO much among us played, met some of my lifelong friends, joined high school and lost weight (no longer super fat like I was in Gr. 8) and began finding out what I wanted to do in life (or well... tried...)' },
      ],
    },
    {
      id: 'first-missions',
      saga: 'First Missions Saga',
      years: '2024',
      summary: 'First time working',
      moments: [
        { date: 'JUN 2024', title: 'ML Intern at STEMAway', body: 'Ikr kinda crazy they gave a Gr. 10 dude with 0 experience a chance LOL.' },
        { date: 'DEC 2024', title: 'Full Stack Developer at SproutHacks', body: 'Built the web platform for a hackathon, front end to back end. Met super cracked UW engineers here. Then... I was like ok UWaterloo here I come. Also went to HawkHacks (and lost), met (interesting...?) people...' },
      ],
    },
    {
      id: 'tournament',
      saga: 'Tournament Saga',
      years: '2025',
      summary: 'Achievement Farming',
      moments: [
        { date: 'JUN 2025', title: 'Coding Instructor at the University of Toronto', body: 'Started teaching. Taught 300+ students and found out I really love kids! But I wanna be a SWE still lol.' },
        { date: '2025', title: 'Top 4 of 60 teams at GenZCanHack', body: 'Second hackathon! Didn\'t place first but you know... it\'s chill...' },
        { date: '2025', title: 'Over $100K in scholarships', body: "Including Queen's University Chancellor's Scholarship and Waterloo's President's Scholarship of Distinction. If only I got Schulich sigh. That'd be more aura." },
      ],
    },
    {
      id: 'waterloo',
      saga: 'Waterloo Saga',
      years: '2026',
      summary: 'University Life.',
      moments: [
        { date: 'JUL 2026', title: 'Software Engineer at Oro', body: 'Joined Oro, an AI fashion stylist w/ 3000+ downloads. Pivoted to an SMS agent. $20k ARR in 2 weeks. Met INSANELY cool UWaterloo engineers/SWEs.' },
        { date: 'SEP 2026', title: 'Started Computer Science at the University of Waterloo', body: 'LIGHT WORKKKK. Met the smartest people I\'ve ever seen. Learned so much.' },
        { date: 'FALL 2026', title: 'Built OhMyDiff', body: 'A moddable Codex runtime in Rust. Mods cut agent costs 25% on 43 SWE-bench Verified. Built with a close friend @ Waterloo :)' },
      ],
    },
    {
      id: 'now',
      saga: 'Now',
      years: 'DEC 2026',
      summary: 'Where things stand today.',
      moments: [
        { date: 'DEC 2026', title: 'Finishing 1A, intern hunt continues', body: 'Cold emails + Applications... wow... this is rough. Learning so much so quickly though. It\'s hard since I am learning inference, system design, recursive self improvement in agents and uni courses but ykw I am pretty bored otherwise. It is actually really fun! I know I will land something awesome :)' },
      ],
    },
  ] satisfies LifeSaga[],
  comments: 'Comments for approved readers are coming soon. Until then, reach me on Instagram or by email.',
}
