import { hero, img } from '../content.js'

const scrollTo = (id) => document.getElementById(id).scrollIntoView()

export default function Hero() {
  return (
    <header>
      <div className="relative flex min-h-screen items-center bg-cover bg-center p-6 text-ivory md:p-16"
        style={{ backgroundImage: `url(${img(hero.image)})` }}>
        <div className="absolute inset-0 bg-editorial/60" />
        <div className="relative">
          <h1 className="whitespace-nowrap font-serif text-[20px] leading-6 text-[#FFF600] min-[360px]:text-[24px] min-[360px]:leading-7 sm:text-[48px] sm:leading-[52px] lg:text-[72px] lg:leading-[76px]">{hero.title}</h1>
          <p className="mt-6 max-w-md text-lg leading-7">{hero.intro}</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <button onClick={() => scrollTo('details')} className="rounded-lg bg-coral px-8 py-4 font-bold text-ink transition-colors hover:bg-ivory">Start as a learner</button>
            <button onClick={() => scrollTo('instructors')} className="rounded-lg border-4 border-ivory px-8 py-3 font-bold transition-colors hover:bg-ivory hover:text-ink">Start as a teacher</button>
          </div>
        </div>
      </div>
    </header>
  )
}
