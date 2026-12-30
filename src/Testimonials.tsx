import { ArrowLeft, ArrowRight } from 'lucide-react'
import { Eyebrow } from './shared'
import { testimonials } from './testimonials'
import { useCarousel } from './useCarousel'
import './testimonials.css'

export function Testimonials() {
  const { index, move, swipe } = useCarousel(testimonials.length)
  return (
    <section
      id="testimonials"
      tabIndex={-1}
      className="voices"
      aria-labelledby="voices-title"
      aria-roledescription="carousel"
    >
      <div className="wrap voices-layout" {...swipe}>
        <div className="voices-intro">
          <Eyebrow>Client testimonials</Eyebrow>
          <h2 id="voices-title">
            In their <em>words.</em>
          </h2>
        </div>
        <div className="voices-quotes" aria-live="polite" aria-atomic="true">
          {testimonials.map(({ name, byline, quote }, i) => (
            <figure key={name} aria-hidden={index !== i}>
              <blockquote>“{quote}”</blockquote>
              <figcaption>
                <span className="voice-initial" aria-hidden="true">
                  {name[0]}
                </span>
                <div>
                  <strong>{name}</strong>
                  {byline}
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="voices-controls">
          <button aria-label="Previous testimonial" onClick={() => move(-1)}>
            <ArrowLeft size={21} />
          </button>
          <span>
            {String(index + 1).padStart(2, '0')}{' '}
            <span>/ {String(testimonials.length).padStart(2, '0')}</span>
          </span>
          <button aria-label="Next testimonial" onClick={() => move(1)}>
            <ArrowRight size={21} />
          </button>
        </div>
      </div>
    </section>
  )
}
