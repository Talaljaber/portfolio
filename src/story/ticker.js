// One animation frame loop for everything that moves: smooth scrolling first, then the page, then the scene,
// so all three are drawn from the same scroll position. A job sleeps when it returns false, until wake().
const jobs = []
let raf = 0

const schedule = () => { if (!raf && jobs.some((job) => job.awake)) raf = requestAnimationFrame(tick) }

function tick(now) {
  raf = 0
  try {
    for (const job of [...jobs]) if (job.awake && job.run(now) === false) job.awake = false
  } finally {
    schedule()
  }
}

export const ORDER = { scroll: 0, page: 1, scene: 2, thread: 3 }

export function addJob(run, order) {
  const job = { run, order, awake: false }
  jobs.push(job)
  jobs.sort((a, b) => a.order - b.order)
  return {
    // true when it was asleep
    wake() {
      if (job.awake) return false
      job.awake = true
      schedule()
      return true
    },
    remove() {
      job.awake = false
      jobs.splice(jobs.indexOf(job), 1)
    },
  }
}
