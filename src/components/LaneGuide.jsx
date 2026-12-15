// Chỉ dẫn làn: mũi tên SVG tự vẽ, dữ liệu làn lấy từ turn:lanes của OpenStreetMap.

import { formatDistance } from '../data/traffic.js'

const ARROW_PATHS = {
  left: 'M23 42V26c0-6-4-10-10-10H9m0 0 6-6m-6 6 6 6',
  straight: 'M23 43V9m0 0-7 8m7-8 7 8',
  right: 'M13 42V26c0-6 4-10 10-10h4m0 0-6-6m6 6-6 6'
}

const DIR_NAMES = { left: 'rẽ trái', straight: 'đi thẳng', right: 'rẽ phải' }

export default function LaneGuide({ lane, className = '' }) {
  if (!lane) return null
  return (
    <section className={`laneguide ${className}`} aria-label="Chỉ dẫn làn">
      <header className="laneguide__head">
        <span className="laneguide__eyebrow">Chỉ dẫn làn · OSM</span>
        <span className="laneguide__dist">còn {formatDistance(lane.remaining)}</span>
      </header>
      <strong className="laneguide__title">{lane.title}</strong>
      <div className="laneguide__lanes">
        {lane.lanes.map((l, i) => (
          <span
            key={i}
            className={`laneguide__lane ${l.active ? 'is-active' : ''} ${l.dirs.length > 1 ? 'is-multi' : ''}`}
            title={`Làn ${i + 1} · ${l.dirs.map((d) => DIR_NAMES[d]).join(', ')}${l.active ? ' · làn nên đi' : ''}`}
          >
            {l.dirs.map((d) => (
              <svg key={d} viewBox="0 0 36 48" fill="none" stroke="currentColor" strokeWidth="4.5"
                strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={ARROW_PATHS[d]} />
              </svg>
            ))}
          </span>
        ))}
      </div>
      {lane.note ? <p className="laneguide__note">{lane.note}</p> : null}
    </section>
  )
}
