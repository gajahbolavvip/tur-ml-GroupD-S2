'use client'

import { useEffect, useState } from 'react'

export default function BannerCarousel({ banners }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    if (banners.length < 2) return undefined
    const timer = setInterval(() => setIndex((i) => (i + 1) % banners.length), 6000)
    return () => clearInterval(timer)
  }, [banners.length])

  const banner = banners[index % banners.length]

  const slide = (
    <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-ink-800 sm:aspect-[21/9]">
      <img src={banner.image_url} alt={banner.title} className="h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
        <h2 className="text-xl font-extrabold uppercase tracking-wide text-white sm:text-4xl">
          {banner.title}
        </h2>
        {banner.subtitle && (
          <p className="mt-1 max-w-2xl text-sm text-slate-300 sm:text-base">{banner.subtitle}</p>
        )}
      </div>
    </div>
  )

  return (
    <div className="relative">
      {banner.link_url ? (
        <a href={banner.link_url} target="_blank" rel="noopener noreferrer" className="block">
          {slide}
        </a>
      ) : (
        slide
      )}
      {banners.length > 1 && (
        <div className="absolute bottom-3 right-4 flex gap-1.5">
          {banners.map((b, i) => (
            <button
              key={b.id}
              type="button"
              aria-label={`Banner ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index % banners.length ? 'w-6 bg-brand' : 'w-2 bg-white/40'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  )
}
