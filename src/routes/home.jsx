import HomeSections from '../components/home/HomeSections.jsx'
import { pageMeta } from '../lib/seo.js'
import HomeStory from '../story/HomeStory.jsx'
import Thread from '../story/Thread.jsx'
import '../styles/story.css'

export const meta = () => pageMeta('/')

export default function Home() {
  return (
    <div className="home">
      <HomeStory />
      <HomeSections />
      <Thread />
    </div>
  )
}
