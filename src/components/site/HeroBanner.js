'use client'

import { useEffect, useState } from 'react'

export default function HeroBanner({ banners }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (banners.length < 2) return undefined
    const timer = setInterval(() => setIndex((i) => (i + 1) % banners.length), 6000)
    return () => clearInterval(timer)
  }, [banners.length])

  const b = banners[index % banners.length]
  const slide = (
    <div className="s-banner">
      <img src={b.image_url} alt={b.title} />
      <div className="s-banner-cap">
        <h2>{b.title}</h2>
        {b.subtitle && <p>{b.subtitle}</p>}
      </div>
    </div>
  )

  return (
    <div className="s-banner-wrap">
      {b.link_url ? (
        <a href={b.link_url} target="_blank" rel="noopener noreferrer">
          {slide}
        </a>
      ) : (
        slide
      )}
      {banners.length > 1 && (
        <div className="s-dots">
          {banners.map((x, i) => (
            <button
              key={x.id}
              type="button"
              aria-label={`Banner ${i + 1}`}
              className={i === index % banners.length ? 'on' : ''}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
