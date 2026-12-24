// The six steps: a headline, one sentence and at most two numbers each. All of it is prerendered text.
// A number is [value, what it is, name, path of that name].
export const CHAPTERS = [
  {
    step: 'Interviews', rail: 'the people with the problem',
    title: 'I start with the people who have the problem.',
    body: 'Restaurant owners, barbers, accountants, a dentist: I ask first and build second.',
    stats: [
      ['15+', 'restaurant owners interviewed', 'DineLink', '/projects/dinelink'],
      ['9+', 'client web apps delivered', 'Services', '/services'],
    ],
  },
  {
    step: 'Spec', rail: 'problem · benefit · done when',
    title: 'Then I write it down so anyone can check it.',
    body: 'Three short answers, clear to a non-technical owner and precise enough to build from: the problem, what you gain, and when it’s done.',
  },
  {
    step: 'Neural network', rail: 'one part of the system',
    title: 'The model is one part, and I measure it.',
    body: 'CampusPulse sorts student requests in English, Jordanian Arabic and Arabizi into six departments.',
    stats: [
      ['0.49 → 0.94', 'held-out category macro-F1', 'CampusPulse', '/projects/campuspulse'],
      ['ICFT 2026', 'paper accepted, water-leak detection', 'HydroSense', '/projects/hydrosense'],
    ],
  },
  {
    step: 'Guardrails', rail: 'declines, never invents',
    title: 'It says no when it doesn’t know.',
    body: 'A new hire asks something the policy doesn’t cover, and Onboarding Academy declines instead of guessing.',
    stats: [
      ['9 / 9', 'jury test cases passed', 'Onboarding Academy', '/projects/onboarding-academy'],
      ['0', 'invented policies'],
    ],
  },
  {
    step: 'Security', rail: 'attacked before launch',
    title: 'I attack it before anyone else does.',
    body: 'VibeSafe, my open-source scanner, checks AI-built apps before they go live.',
    stats: [
      ['108 / 108', 'attack attempts flagged', 'CampusPulse', '/projects/campuspulse'],
      ['1,800+', 'installs across Open VSX and npm', 'VibeSafe', '/projects/vibesafe'],
    ],
  },
  {
    step: 'In use', rail: 'where it has to work',
    title: 'It only counts when people use it.',
    body: 'I built the MedModelle store and still support it today, including the 2 am problems.',
    stats: [
      ['50K+', 'users a day on the platform I work on', 'Activepieces', '/about'],
      ['4', 'salons in the pilot', 'Mawa3eed', '/projects/mawa3eed'],
    ],
  },
]
