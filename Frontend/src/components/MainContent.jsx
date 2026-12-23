import { img } from '../content.js'
import { Link } from 'react-router-dom'

const blendedImageMask = {
  WebkitMaskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)',
  maskImage: 'radial-gradient(closest-side, #000 72%, transparent 100%)',
}

export default function MainContent({ data }) {
  return (
    <section
      id={data.id}
      className={`grid items-center gap-12 px-6 py-16 md:px-16 md:py-24 ${data.imageLeft ? 'md:grid-cols-[2fr_3fr]' : 'md:grid-cols-[3fr_2fr]'}`}
    >
      
      <div className={`w-full max-w-3xl ${data.imageLeft ? 'md:justify-self-end' : ''}`}>
        <h2 className="font-serif text-[40px] leading-[44px] text-editorial md:text-[56px] md:leading-[60px]">
          {data.heading}
        </h2>
        {/* <p className={`mt-8 text-lg leading-8 ${data.imageLeft ? '' : 'max-w-md'}`}>{data.body}</p> */}
        <p className="mt-8 text-lg leading-8">{data.body}</p>
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {data.features.map((text) => (
            <li key={text} className="rounded-lg border-l-4 border-editorial bg-white px-5 py-3 text-base font-semibold leading-6 text-ink shadow-md motion-safe:transition-transform motion-safe:hover:-translate-y-1">
              {text}
            </li>
          ))}
        </ul>
        <Link to={`/register?role=${data.imageLeft ? 'instructor' : 'learner'}`} className="mt-8 inline-block rounded-lg bg-coral px-8 py-4 font-bold text-ink">
          {data.imageLeft ? 'Register as Instructor' : 'Register as Learner'}
        </Link>
      </div>

      <img
        src={img(data.image)}
        alt={data.alt}
        style={blendedImageMask}
        className={`aspect-square w-full max-w-md justify-self-center object-cover mix-blend-multiply ${data.imageLeft ? 'md:order-first' : ''}`}
      />
    </section>
  )
}