// Wins, finals, talks and press. Participation without a result is left out on purpose.

const TTI_LAB = 'https://tti-jo.org/tti-empowers-innovators-at-falling-walls-lab-jordan'
const BERLIN_PITCH = 'https://youtu.be/W_XHHXGQXUU'

export const achievements = [
  {
    id: 'falling-walls-jordan-2025',
    group: 'wins',
    year: '2025',
    title: '1st place, Falling Walls Lab Jordan',
    description: 'First of 50+ competitors with DineLink, and Jordan’s representative in Berlin. Organized with DAAD.',
    project: 'dinelink',
    link: TTI_LAB,
    linkLabel: 'TTi announcement',
    featured: true,
  },
  {
    id: 'falling-walls-berlin-2025',
    group: 'wins',
    year: '2025',
    title: 'Top 100, Falling Walls Global Finals, Berlin',
    description: 'Speaker and youngest finalist, chosen from 2,750+ applicants.',
    project: 'dinelink',
    link: BERLIN_PITCH,
    linkLabel: 'Watch the pitch',
    featured: true,
  },
  {
    id: 'ai-quest-2026',
    group: 'wins',
    year: '2026',
    title: '1st place, AI Quest 2026 “Fix My Campus!”',
    description: 'The AI and machine learning competition at the German Jordanian University, won with CampusPulse.',
    project: 'campuspulse',
    featured: true,
  },
  {
    id: 'icft-2026',
    group: 'wins',
    year: '2026',
    title: 'Paper accepted at ICFT 2026',
    description: 'Co-author of the HydroSense paper on low-cost water-leak detection.',
    project: 'hydrosense',
    featured: true,
  },
  {
    id: 'rally-fintech-2026',
    group: 'wins',
    year: '2026',
    title: '5th place, Rally Fintech Hackathon',
    description: 'Eltizamati, a bilingual app for tracking loans, Murabaha financing and credit cards.',
    project: 'eltizamati',
    featured: true,
  },
  {
    id: 'business-game-tti',
    group: 'wins',
    year: '2025',
    title: 'Winner, The Business Game, TTi',
    description: 'The prize was a mentorship program with Ecoventure.',
  },
  {
    id: 'queen-rania-competition',
    group: 'finals',
    year: '2025',
    title: 'Finalist, Queen Rania National Entrepreneurship Competition',
    description: 'Held at PSUT.',
  },
  {
    id: 'national-tech-parade',
    group: 'finals',
    year: '2025',
    title: 'Finalist, National Technology Parade',
    description: 'Held at HTU.',
  },
  {
    id: 'gju-3030',
    group: 'finals',
    year: '2025',
    title: 'Finalist, GJU 3030 Innovation Competition',
    description: 'At the German Jordanian University.',
  },
  {
    id: 'falling-walls-ambassador',
    group: 'talks',
    year: '2026',
    title: 'Falling Walls ambassador for Jordan',
    description: 'Spoke at the Amman and Ramallah events and mentored participants on their pitches.',
  },
  {
    id: 'berlin-pitch',
    group: 'talks',
    year: '2025',
    title: '“Breaking the Wall of Blind Hospitality”',
    description: 'My DineLink pitch at the Global Finals in Berlin.',
    link: BERLIN_PITCH,
    linkLabel: 'Watch on YouTube',
  },
  {
    id: 'arab-youth-conference',
    group: 'talks',
    year: '2025',
    title: 'Eighth Arab Youth Conference',
    description: 'Speaker and university representative, on DineLink and the Falling Walls win.',
  },
]

export const press = [
  {
    id: 'gju-feature',
    outlet: 'German Jordanian University',
    title: 'German Jordanian University shines as its student wins global innovation competition',
    href: 'https://www.gju.edu.jo/news/german-jordanian-university-shines-its-student-wins-global-innovation-competition-20552',
  },
  {
    id: 'tti-berlin',
    outlet: 'TTi',
    title: 'From Jordan to Berlin: Talal Jaber represents Jordan at the Falling Walls Lab Global Finals',
    href: 'https://tti-jo.org/from-jordan-to-berlin-talal-jaber-represents-jordan-at-the-falling-walls-lab-global-finals/',
  },
  {
    id: 'tti-lab',
    outlet: 'TTi',
    title: 'TTi empowers innovators at Falling Walls Lab Jordan',
    href: TTI_LAB,
  },
]
