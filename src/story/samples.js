// Plain data shared by the page (which renders it as text) and the scene (which animates it).

// The labelled clusters at the end of the path. `dest` in a sample points into this list.
export const PRODUCTS = ['DineLink', 'Mawa3eed', 'Eltizamati', 'MedModelle', 'CampusPulse', 'Activepieces']

// The people I have built for. Their sentences are illustrative drafts, not quotes, and the page labels them
// as examples. Everything in `log` and `card` is a fact from the CV or from the owner.
export const SAMPLES = [
  {
    chip: 'Restaurant owner', lang: 'en', dir: 'ltr', dest: 0,
    text: 'I work every night and still can’t tell which dishes make money',
    log: { listen: '15+ owner interviews', spec: 'what owners need most', build: 'AI-powered restaurant management', use: 'DineLink' },
    card: ['In incubation', 'DineLink', 'Founder & CTO · 1st of 50+ at Falling Walls Lab Jordan'],
  },
  {
    chip: 'Barber', lang: 'en', dir: 'ltr', dest: 1,
    text: 'My phone keeps ringing for bookings while I am cutting hair',
    log: { listen: 'barbershops in Palestine', spec: 'fewer calls, a full chair', build: 'a booking platform', use: 'Mawa3eed' },
    card: ['In daily use', 'Mawa3eed', 'Founder · piloted with 4 salons'],
  },
  {
    chip: 'Accountant', lang: 'en', dir: 'ltr', dest: 2,
    text: 'People bring me loans and cards and can’t say what they owe in total',
    log: { listen: 'working with accountants', spec: 'one clear view of what is owed', build: 'decimal-safe financial engine', use: 'Eltizamati' },
    card: ['Fintech app', 'Eltizamati', 'Product & technical lead · 5th place, Rally Fintech Hackathon'],
  },
  {
    chip: 'Dentist', lang: 'en', dir: 'ltr', dest: 3,
    text: 'My scrubs brand has customers but no store of its own',
    log: { listen: 'working with a dentist', spec: 'a store the brand owns', build: 'the store, end to end', use: 'MedModelle' },
    card: ['In use', 'MedModelle', 'Built it, and I still support it, including the 2 am problems'],
  },
  {
    chip: 'Student', lang: 'ar', dir: 'rtl', dest: 4,
    text: 'المكيف بالقاعة خربان من أسبوع والجو نار',
    gloss: 'The classroom AC has been broken for a week and it is boiling',
    log: { listen: 'Jordanian Arabic', spec: 'route to 1 of 6 departments', model: 'held-out macro-F1 0.49 → 0.94', guard: 'asks back when unsure', security: '108 / 108 attacks flagged', use: 'CampusPulse' },
    card: ['Live app', 'CampusPulse', '$0.03 per 1,000 requests · 1st place, AI Quest 2026'],
  },
  {
    chip: 'New hire', lang: 'en', dir: 'ltr', declined: true,
    text: 'Can I expense a standing desk for my home office?',
    log: { listen: 'new-hire question', spec: 'answer only from policy', model: 'no policy covers it', guard: 'declined, nothing invented' },
    card: ['Declined', 'Onboarding Academy', 'Not in the policy, so no answer is made up. 9 of 9 jury cases passed.'],
  },
]

const LOG_KEYS = [['listen', 'listen'], ['spec', 'spec'], ['build', 'build'], ['model', 'model'], ['guard', 'guard'], ['security', 'security'], ['use', 'lands in']]

// The log rows a sample has, in order. A declined request stops at the guardrails.
export const logRows = (sample) => LOG_KEYS.filter(([key]) => sample.log[key]).map(([key, label]) => ({
  key, label, value: sample.log[key],
  state: key === 'use' ? 'good' : key === 'guard' && sample.declined ? 'hold' : undefined,
}))

// The journey the scene follows while the page is scrolled, unless the visitor picked a person:
// the dentist's store, because it is live and still supported today.
export const DEFAULT_JOURNEY = 3
