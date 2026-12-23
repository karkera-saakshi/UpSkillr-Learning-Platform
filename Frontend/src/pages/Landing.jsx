import { Link } from 'react-router-dom'
import { sections } from '../content.js'
import Hero from '../components/Hero.jsx'
import MainContent from '../components/MainContent.jsx'
import { img } from '../content.js'

export default function Landing() {
  return (
    <div className="home fade">
      <Link to="/login" className="absolute right-4 top-4 z-10 rounded-lg bg-coral px-5 py-2 font-bold text-ink">
        Log in
      </Link>
      <Hero />
      <main>
        {sections.map((data) => <MainContent key={data.id} data={data} />)}
      </main>
    </div>
  )
}