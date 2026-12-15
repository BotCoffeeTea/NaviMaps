import { useEffect, useMemo, useRef, useState } from 'react'
import MapCanvas from './components/MapCanvas.jsx'
import LaneGuide from './components/LaneGuide.jsx'
import { signMarkup } from './components/signMarkup.js'
import {
  CITY, PLACES, SIGNS, TRAFFIC, TRAFFIC_LEVELS, SIGN_LABELS, SIGN_GROUPS,
  isCamera, signTitle, haversine, formatDistance
} from './data/traffic.js'
import { SIM_ROUTE, createSimRunner, SIM_TIME_SCALE } from './data/simulation.js'
import { PROVINCES, planNationalRoute, retryNationalTrace } from './data/nationalRoute.js'

const Icon = ({ name, size = 18 }) => {
  const paths = {
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" /></>,
    moon: <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
    cube: <><path d="M12 2.8 21 7v10l-9 4.2L3 17V7l9-4.2z" /><path d="M3 7l9 4.2L21 7M12 21.2V11.2" /></>,
    compass: <><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2z" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    minus: <path d="M5 12h14" />,
    sign: <><circle cx="12" cy="12" r="8.5" /><path d="M12 8v5M12 16h.01" /></>,
    camera: <><rect x="3" y="6" width="12" height="10" rx="2" /><path d="m15 10 6-3v10l-6-3" /></>,
    traffic: <><path d="M4 17h4l2-6h5l2 6h3" /><path d="M7 17v3M17 17v3" /><circle cx="7" cy="17" r="1" /><circle cx="17" cy="17" r="1" /></>,
    route: <><circle cx="6" cy="18" r="2.5" /><circle cx="18" cy="6" r="2.5" /><path d="M8.5 18H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5" /></>,
    pin: <><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" /><circle cx="12" cy="10" r="2.5" /></>,
    chevron: <path d="m6 9 6 6 6-6" />,
    spark: <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.3 6.3l2.8 2.8M14.9 14.9l2.8 2.8M17.7 6.3l-2.8 2.8M9.1 14.9l-2.8 2.8" />,
    locate: <><circle cx="12" cy="12" r="3" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /><circle cx="12" cy="12" r="8" /></>,
    list: <path d="M4 7h16M4 12h16M4 17h16" />
  }
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

const Brand = () => (
  <div className="brand">
    <span className="brand__mark">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#3b82f6" />
            <stop offset="1" stopColor="#1d4ed8" />
          </linearGradient>
        </defs>
        <path d="M24 4c-7.7 0-14 6.2-14 13.9C10 28.4 24 44 24 44s14-15.6 14-26.1C38 10.2 31.7 4 24 4z" fill="url(#brandGrad)" />
        <circle cx="24" cy="18" r="7.2" fill="#fff" />
        <path d="m22 13 6 5-6 5 1.2-5L22 13z" fill="#1d4ed8" />
      </svg>
    </span>
    <div>
      <strong>NaviMaps</strong>
      <span>Bản đồ giao thông 3D</span>
    </div>
  </div>
)

const n1 = (v) => v.toFixed(1).replace('.', ',')
const cleanError = (e) => String(e?.message || 'lỗi mạng').replace(/\.$/, '')
const DEMO_RUNNER = createSimRunner(SIM_ROUTE)
const tripToRoute = (trip) => ({
  coords: trip.coords,
  distance: trip.distanceKm * 1000,
  minutes: trip.osrmMinutes,
  target: { road: trip.name },
  national: true
})

export default function App() {
  const mapRef = useRef(null)
  const searchRef = useRef(null)
  const tripAbortRef = useRef(null)
  const [theme, setTheme] = useState('light')
  const [mode3d, setMode3d] = useState(true)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [selected, setSelected] = useState(null)
  const [center, setCenter] = useState(CITY.center)
  const [speed, setSpeed] = useState(48)
  const [route, setRoute] = useState(null)
  const [routeBusy, setRouteBusy] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(true)
  const [fromId, setFromId] = useState('ha-noi')
  const [toId, setToId] = useState('bac-ninh')
  const [trip, setTrip] = useState(null)
  const [tripBusy, setTripBusy] = useState(false)
  const [tripStatus, setTripStatus] = useState('')
  const [tripError, setTripError] = useState('')
  const [tripProgress, setTripProgress] = useState(null)
  const [tripRetrying, setTripRetrying] = useState(false)
  const [sim, setSim] = useState(null)
  const [simRun, setSimRun] = useState(0)
  const [simPaused, setSimPaused] = useState(false)
  const [simTick, setSimTick] = useState(null)
  const [showSimReport, setShowSimReport] = useState(false)
  const [driveMode, setDriveMode] = useState(false)

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
        setSearchOpen(true)
      }
      if (e.key === 'Escape') {
        setSelected(null)
        setSearchOpen(false)
        setShowSimReport(false)
        setDriveMode(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const measured = useMemo(() => {
    const list = SIGNS.map((s) => ({ ...s, distance: haversine(center, s.coords) }))
    const speedSigns = list.filter((s) => s.value && (s.type === 'speed' || s.type.startsWith('camera')))
    const nearestLimit = speedSigns.sort((a, b) => a.distance - b.distance)[0] ?? null
    const cameras = list.filter(isCamera).sort((a, b) => a.distance - b.distance)
    return { list, nearestLimit, nearestCamera: cameras[0] ?? null }
  }, [center])

  const simActive = !!sim
  const simData = sim?.data ?? null
  const simRunData = sim?.runner?.run ?? null
  const isTripSim = sim?.kind === 'trip'
  const limit = measured.nearestLimit?.value ?? 50
  const hudLimit = simActive && simTick ? simTick.limit : limit
  const hudSpeed = simActive && simTick ? Math.round(simTick.speed) : speed
  const hudSpeeding = hudSpeed > hudLimit
  const hudRoad = simActive
    ? (simTick?.road ?? simData?.start?.ward ?? '')
    : (measured.nearestLimit?.road ?? 'Chưa xác định')
  const simDone = simActive && simTick?.progress >= 1
  // Một nguồn cảnh báo dùng chung cho HUD và chế độ lái: vượt giới hạn trước, rồi biển kế tiếp.
  const nextSign = simActive && !simDone ? simTick?.nextSign : null
  const alert = hudSpeeding
    ? { kind: 'over', title: `Vượt giới hạn ${hudSpeed - hudLimit} km/h`, sub: `${hudRoad} · giới hạn ${hudLimit} km/h` }
    : nextSign
      ? { kind: 'sign', near: nextSign.remaining <= 350, sign: nextSign, title: nextSign.title, sub: nextSign.road, remaining: nextSign.remaining }
      : null
  const nextLane = simActive && !simDone ? simTick?.lane : null
  const lane = nextLane && nextLane.remaining <= 800 ? nextLane : null

  const filteredSigns = useMemo(() => {
    if (filter === 'traffic') return []
    const base = measured.list.filter((s) =>
      filter === 'all' ? true : filter === 'camera' ? isCamera(s) : !isCamera(s)
    )
    return base.sort((a, b) => a.distance - b.distance)
  }, [measured, filter])

  const nearbyTraffic = useMemo(() =>
    TRAFFIC.map((t) => ({ ...t, distance: haversine(center, t.coords[0]) })).sort((a, b) => a.distance - b.distance)
  , [center])

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return []
    const places = PLACES.filter((p) => `${p.name} ${p.address}`.toLowerCase().includes(q))
      .map((p) => ({ kind: 'place', item: p, label: p.name, sub: p.address }))
    const signs = SIGNS.filter((s) => `${signTitle(s)} ${s.road} ${s.district}`.toLowerCase().includes(q))
      .map((s) => ({ kind: 'sign', item: s, label: signTitle(s), sub: `${s.road} · ${s.district}` }))
    return [...places, ...signs].slice(0, 6)
  }, [query])

  const goTo = (place) => {
    setQuery(place.name)
    setSearchOpen(false)
    setSelected(null)
    mapRef.current?.flyTo(place.coords, place.zoom ?? 16.2)
  }

  const pickSuggestion = (s) => {
    if (s.kind === 'place') {
      goTo(s.item)
    } else {
      setQuery(s.label)
      setSearchOpen(false)
      setSelected(s.item)
    }
  }

  const selectSign = (sign) => {
    setSelected(sign)
    setSearchOpen(false)
    setSheetOpen(false)
  }

  async function makeRoute(sign) {
    if (!sign) return
    const from = center
    setRouteBusy(true)
    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${from[0]},${from[1]};${sign.coords[0]},${sign.coords[1]}?overview=full&geometries=geojson`
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 7000)
      const res = await fetch(url, { signal: controller.signal })
      clearTimeout(timer)
      if (!res.ok) throw new Error('route failed')
      const data = await res.json()
      const r = data.routes?.[0]
      if (!r) throw new Error('no route')
      setRoute({ coords: r.geometry.coordinates, distance: r.distance, minutes: r.duration / 60, target: sign })
      mapRef.current?.fitRoute(r.geometry.coordinates)
    } catch {
      const d = haversine(from, sign.coords) * 1.3
      setRoute({ coords: [from, sign.coords], distance: d, minutes: (d / 1000 / 28) * 60, target: sign, approx: true })
      mapRef.current?.fitRoute([from, sign.coords])
    } finally {
      setRouteBusy(false)
      setSelected(null)
    }
  }

  const startSimFrom = (data, runner, kind, scale) => {
    setSelected(null)
    setRoute(null)
    setSearchOpen(false)
    setSheetOpen(false)
    setSimTick(null)
    setSimPaused(false)
    setShowSimReport(false)
    setSim({ data, runner, scale, kind })
    setSimRun((n) => n + 1)
  }

  const startSimulation = () => {
    startSimFrom(SIM_ROUTE, DEMO_RUNNER, 'demo', SIM_TIME_SCALE)
  }

  const startTripSimulation = (data = trip) => {
    if (!data) return
    const runner = createSimRunner(data)
    // Tuyến dài: tăng tốc độ thời gian để mô phỏng kết thúc trong ~45 giây thực.
    const scale = Math.max(SIM_TIME_SCALE, Math.ceil(runner.run.totalSec / 45))
    startSimFrom(data, runner, 'trip', scale)
  }

  const restartSimulation = () => {
    if (sim?.kind === 'trip' && simData) startTripSimulation(simData)
    else startSimulation()
  }

  const stopSimulation = () => {
    const wasTrip = sim?.kind === 'trip'
    setSim(null)
    setSimPaused(false)
    setShowSimReport(false)
    setDriveMode(false)
    setSimTick(null)
    if (wasTrip && trip) setRoute(tripToRoute(trip))
  }

  const clearRoute = () => {
    setRoute(null)
    setTrip(null)
    setTripStatus('')
    setTripError('')
  }

  const cancelTrip = () => {
    tripAbortRef.current?.abort()
  }

  const traceProgressText = (p, action) => {
    if (p.stage !== 'trace') return 'Đang dựng biển báo và chỉ dẫn làn…'
    const base = `Đang ${action} dữ liệu OSM`
    return p.total > 1 ? `${base}… (${p.done}/${p.total} đoạn)` : `${base}…`
  }

  const tripSummary = (data) => {
    const speedCount = data.signs.filter((s) => s.type === 'speed').length
    return `${speedCount} biển tốc độ, ${data.signals.length} đèn tín hiệu, ${data.lanes.length} điểm làn.`
  }

  const tripStatusText = (data) => (data.traceStatus === 'full'
    ? `Đã tải đủ dữ liệu OSM (${data.osrmHost}): ${tripSummary(data)}`
    : `Tuyến dùng giới hạn mặc định cho ${data.failedChunks}/${data.chunkCount} đoạn vì thiếu dữ liệu OSM. ${tripSummary(data)}`)

  const applyTrip = (data, fit = false) => {
    setTrip(data)
    setRoute(tripToRoute(data))
    if (!fit) return
    // Trên điện thoại, thu gọn danh sách để thẻ tuyến và nút mô phỏng không bị che;
    // chờ bố cục ổn định rồi mới căn tuyến (setPadding lúc đổi bố cục sẽ dừng fitBounds).
    const narrow = window.innerWidth <= 900
    if (narrow) setSheetOpen(false)
    setTimeout(() => mapRef.current?.fitRoute(data.coords), narrow ? 260 : 0)
  }

  async function planTrip() {
    const from = PROVINCES.find((p) => p.id === fromId)
    const to = PROVINCES.find((p) => p.id === toId)
    if (!from || !to) return
    if (from.id === to.id) {
      setTripError('Chọn điểm đi và điểm đến khác nhau.')
      setTripStatus('')
      return
    }
    tripAbortRef.current?.abort()
    const controller = new AbortController()
    tripAbortRef.current = controller
    setTripBusy(true)
    setTripError('')
    setTripProgress({ stage: 'routing', done: 0, total: 0 })
    setTripStatus('Đang tính tuyến OSRM…')
    setSelected(null)
    setSearchOpen(false)
    try {
      const data = await planNationalRoute(from, to, (p) => {
        setTripProgress(p)
        setTripStatus(p.stage === 'routing' ? 'Đang tính tuyến OSRM…' : traceProgressText(p, 'tải'))
      }, controller.signal)
      if (controller.signal.aborted) return
      applyTrip(data, true)
      setTripStatus(tripStatusText(data))
    } catch (e) {
      if (e?.name === 'AbortError') setTripStatus('')
      else {
        setTripError(`Không lập được tuyến: ${cleanError(e)}.`)
        setTripStatus('')
      }
    } finally {
      if (tripAbortRef.current === controller) {
        tripAbortRef.current = null
        setTripBusy(false)
        setTripProgress(null)
      }
    }
  }

  async function retryTrace() {
    if (!trip || tripRetrying) return
    setTripRetrying(true)
    setTripError('')
    setTripStatus('Đang tải lại dữ liệu OSM…')
    try {
      const data = await retryNationalTrace(trip, (p) => setTripStatus(traceProgressText(p, 'tải lại')))
      applyTrip(data)
      setTripStatus(tripStatusText(data))
    } catch (e) {
      setTripError(`Không tải lại được dữ liệu OSM: ${cleanError(e)}.`)
      setTripStatus('')
      // Trên điện thoại, mở bảng để thông báo lỗi và nút thử lại không bị che.
      if (window.innerWidth <= 900) setSheetOpen(true)
    } finally {
      setTripRetrying(false)
    }
  }

  const tripPercent = !tripProgress
    ? 0
    : tripProgress.stage === 'trace' && tripProgress.total > 0
      ? Math.round((tripProgress.done / tripProgress.total) * 90) + 5
      : tripProgress.stage === 'build' ? 96 : 6

  const counts = {
    all: SIGNS.length,
    sign: SIGNS.filter((s) => !isCamera(s)).length,
    camera: SIGNS.filter(isCamera).length,
    traffic: TRAFFIC.length
  }

  return (
    <div className="app" data-theme={theme}>
      <MapCanvas
        ref={mapRef}
        theme={theme}
        mode3d={mode3d}
        filter={filter}
        selected={selected}
        route={route}
        simActive={simActive}
        simRun={simRun}
        simPaused={simPaused}
        simData={simData}
        simRunner={sim?.runner ?? null}
        simScale={sim?.scale ?? SIM_TIME_SCALE}
        onSimTick={setSimTick}
        onSimEnd={() => setShowSimReport(true)}
        onSelect={selectSign}
        onMoveEnd={setCenter}
        onUserPan={() => setSearchOpen(false)}
      />

      <header className="topbar">
        <Brand />
        <div className="topbar__right">
          <span className="city-chip">
            <span className="live-dot" />
            {CITY.name}
            <em>Dữ liệu mẫu</em>
          </span>
          <button
            className={`icon-btn sim-btn ${simActive ? 'is-on' : ''}`}
            onClick={simActive ? stopSimulation : startSimulation}
            title={simActive ? 'Dừng mô phỏng test' : 'Mô phỏng test Phường Bắc Giang → Phường Kinh Bắc'}
            aria-label="Mô phỏng test Phường Bắc Giang và Phường Kinh Bắc"
            aria-pressed={simActive}
          >
            <Icon name="route" />
            <span>Mô phỏng</span>
          </button>
          <button
            className={`icon-btn ${mode3d ? 'is-on' : ''}`}
            onClick={() => setMode3d((v) => !v)}
            title="Bật/tắt bản đồ 3D"
            aria-pressed={mode3d}
          >
            <Icon name="cube" />
            <span>3D</span>
          </button>
          <button
            className="icon-btn"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            title="Đổi giao diện sáng/tối"
          >
            <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
          </button>
        </div>
      </header>

      <aside className={`panel ${sheetOpen ? 'is-open' : ''}`}>
        <button className="sheet-toggle" onClick={() => setSheetOpen((v) => !v)}>
          <Icon name="list" size={16} />
          {sheetOpen ? 'Thu gọn danh sách' : 'Mở danh sách'}
          <Icon name="chevron" size={16} />
        </button>

        <div className="search">
          <span className="search__icon"><Icon name="search" /></span>
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => { setQuery(e.target.value); setSearchOpen(true) }}
            onFocus={() => setSearchOpen(true)}
            placeholder="Tìm địa điểm, biển báo, tuyến phố…"
            aria-label="Tìm kiếm"
          />
          {query && (
            <button className="search__clear" onClick={() => { setQuery(''); setSearchOpen(false) }} aria-label="Xoá tìm kiếm">
              <Icon name="close" size={14} />
            </button>
          )}
          <kbd>Ctrl K</kbd>
          {searchOpen && suggestions.length > 0 && (
            <ul className="suggestions">
              {suggestions.map((s) => (
                <li key={`${s.kind}-${s.item.id}`}>
                  <button onMouseDown={(e) => e.preventDefault()} onClick={() => pickSuggestion(s)}>
                    <span className="suggestions__icon">
                      <Icon name={s.kind === 'place' ? 'pin' : isCamera(s.item) ? 'camera' : 'sign'} size={16} />
                    </span>
                    <span>
                      <strong>{s.label}</strong>
                      <em>{s.sub}</em>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="planner">
          <div className="planner__head">
            <span className="planner__icon"><Icon name="route" size={15} /></span>
            <strong>Tuyến toàn quốc</strong>
            <em>34 tỉnh thành · OSM</em>
          </div>
          <div className="planner__row">
            <label>
              <span>Điểm đi</span>
              <select value={fromId} onChange={(e) => { setFromId(e.target.value); setTripError('') }} aria-label="Điểm đi">
                {PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
            <label>
              <span>Điểm đến</span>
              <select value={toId} onChange={(e) => { setToId(e.target.value); setTripError('') }} aria-label="Điểm đến">
                {PROVINCES.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            </label>
          </div>
          <button className="btn btn--primary planner__btn" onClick={planTrip} disabled={tripBusy}>
            <Icon name="route" size={15} />
            {tripBusy ? 'Đang lập tuyến…' : 'Lập tuyến & dữ liệu OSM'}
          </button>
          {tripBusy && (
            <div className="planner__progress" role="status" aria-live="polite">
              <div className="planner__bar" aria-hidden="true"><span style={{ width: `${tripPercent}%` }} /></div>
              <div className="planner__msg-row">
                <span className="planner__status">{tripStatus}</span>
                <button type="button" className="planner__link" onClick={cancelTrip}>Huỷ</button>
              </div>
            </div>
          )}
          {!tripBusy && tripError && (
            <div className="planner__msg is-error" role="alert">
              <span>{tripError}</span>
              <button type="button" className="planner__link" onClick={planTrip}>Thử lại</button>
            </div>
          )}
          {!tripBusy && !tripError && trip && tripStatus && (
            <span className="planner__status is-ok">{tripStatus}</span>
          )}
          {!tripBusy && trip && trip.traceStatus !== 'full' && (
            <div className="planner__msg is-warn" role="status">
              <span>
                {trip.traceStatus === 'default'
                  ? `Chưa lấy được dữ liệu OSM (${trip.chunkCount} đoạn). Tuyến đang dùng giới hạn mặc định.`
                  : `Thiếu dữ liệu OSM cho ${trip.failedChunks}/${trip.chunkCount} đoạn. Đoạn thiếu dùng giới hạn mặc định.`}
              </span>
              <button type="button" className="planner__link" onClick={retryTrace} disabled={tripRetrying}>
                {tripRetrying ? 'Đang tải lại…' : 'Thử lại dữ liệu OSM'}
              </button>
            </div>
          )}
        </div>

        <div className="filters" role="tablist" aria-label="Lọc dữ liệu">
          {[
            ['all', 'Tất cả'],
            ['sign', 'Biển báo'],
            ['camera', 'Camera'],
            ['traffic', 'Ùn tắc']
          ].map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={filter === key}
              className={filter === key ? 'is-active' : ''}
              onClick={() => { setFilter(key); setSelected(null) }}
            >
              {label}
              <span className="filters__count">{counts[key]}</span>
            </button>
          ))}
        </div>

        <div className="panel__head">
          <h2>{filter === 'traffic' ? 'Mật độ giao thông' : 'Gần vị trí này'}</h2>
          <span>{filter === 'traffic' ? nearbyTraffic.length : filteredSigns.length} mục</span>
        </div>

        <div className="list">
          {filter === 'traffic' ? (
            nearbyTraffic.map((t) => {
              const level = TRAFFIC_LEVELS[t.level]
              return (
                <button key={t.id} className="row" onClick={() => mapRef.current?.flyTo(t.coords[0], 15.8)}>
                  <span className="row__dot" style={{ background: level.color }} />
                  <span className="row__body">
                    <strong>{t.road}</strong>
                    <em>{level.label} · {t.speed} km/h · cách {formatDistance(t.distance)}</em>
                  </span>
                  <span className={`row__speed ${t.level}`}>{t.speed}<small>km/h</small></span>
                </button>
              )
            })
          ) : filteredSigns.length === 0 ? (
            <p className="empty">Không có mục nào trong bộ lọc này.</p>
          ) : (
            filteredSigns.map((s) => (
              <button
                key={s.id}
                className={`row ${selected?.id === s.id ? 'is-selected' : ''}`}
                onClick={() => selectSign(s)}
              >
                <span className="row__icon" dangerouslySetInnerHTML={{ __html: signMarkup(s.type, s.value) }} />
                <span className="row__body">
                  <strong>{signTitle(s)}</strong>
                  <em>{s.road} · cách {formatDistance(s.distance)}</em>
                </span>
                <span className={`row__tag ${isCamera(s) ? 'tag-camera' : 'tag-sign'}`}>
                  {isCamera(s) ? 'Camera' : 'Biển báo'}
                </span>
              </button>
            ))
          )}
        </div>

        <div className="legend legend--panel">
          <span className="legend__title">Giao thông</span>
          {Object.entries(TRAFFIC_LEVELS).map(([key, v]) => (
            <span key={key} className="legend__item"><i style={{ background: v.color }} />{v.label}</span>
          ))}
        </div>

        <div className="panel__foot">
          <span>Bản đồ OpenFreeMap · OSM</span>
          <span className="panel__foot-dot" />
          <span>Cập nhật 2 phút trước</span>
        </div>
      </aside>

      <section className="hud" aria-label="Tốc độ và cảnh báo">
        <div className={`hud__limit ${hudSpeeding ? 'is-danger' : ''}`}>
          <div className="hud__ring">
            <span className="hud__value">{hudLimit}</span>
            <span className="hud__unit">km/h</span>
          </div>
          <div className="hud__limit-meta">
            <strong>Tốc độ giới hạn</strong>
            <span>{hudRoad}</span>
          </div>
        </div>

        <div className="hud__speed">
          <div className="hud__speed-head">
            <span>Tốc độ mô phỏng</span>
            <span className={`hud__state ${hudSpeeding ? 'is-danger' : ''}`}>
              {hudSpeeding ? 'Vượt giới hạn' : 'Trong giới hạn'}
            </span>
          </div>
          <div className="hud__speed-main">
            <strong>{hudSpeed}</strong><span>km/h</span>
            {!simActive && (
              <div className="stepper">
                <button onClick={() => setSpeed((v) => Math.max(0, v - 5))} aria-label="Giảm tốc độ"><Icon name="minus" size={14} /></button>
                <button onClick={() => setSpeed((v) => Math.min(130, v + 5))} aria-label="Tăng tốc độ"><Icon name="plus" size={14} /></button>
              </div>
            )}
          </div>
          <div className="hud__bar"><span style={{ width: `${Math.min(100, (hudSpeed / 110) * 100)}%` }} /></div>
        </div>

        {alert ? (
          <div className={`hud__alert ${alert.kind === 'over' || alert.near ? 'is-near' : ''} ${alert.kind === 'over' ? 'is-over' : ''}`}>
            {alert.sign ? (
              <span className="hud__alert-icon" dangerouslySetInnerHTML={{ __html: signMarkup(alert.sign.type, alert.sign.value) }} />
            ) : (
              <span className="hud__alert-icon"><Icon name="sign" size={17} /></span>
            )}
            <span>
              <strong>{alert.kind === 'sign' && alert.near ? 'Sắp tới · ' : ''}{alert.title}</strong>
              <em>{alert.sub}{alert.remaining != null ? ` · cách ${formatDistance(alert.remaining)}` : ''}</em>
            </span>
            {simActive ? (
              <button onClick={() => setShowSimReport(true)} aria-label="Xem báo cáo mô phỏng">Báo cáo</button>
            ) : (
              <button onClick={() => setSpeed(limit)}>Về {limit}</button>
            )}
          </div>
        ) : !simActive && measured.nearestCamera && (
          <div className={`hud__alert ${measured.nearestCamera.distance < 500 ? 'is-near' : ''}`}>
            <span className="hud__alert-icon"><Icon name="camera" size={17} /></span>
            <span>
              <strong>{SIGN_LABELS[measured.nearestCamera.type]}</strong>
              <em>{measured.nearestCamera.road} · cách {formatDistance(measured.nearestCamera.distance)}</em>
            </span>
            <button onClick={() => selectSign(measured.nearestCamera)} aria-label="Xem camera">Xem</button>
          </div>
        )}
      </section>

      <div className="map-tools">
        <button className="tool" onClick={() => mapRef.current?.zoomIn()} aria-label="Phóng to"><Icon name="plus" /></button>
        <button className="tool" onClick={() => mapRef.current?.zoomOut()} aria-label="Thu nhỏ"><Icon name="minus" /></button>
        <button className="tool" onClick={() => mapRef.current?.resetNorth()} aria-label="Xoay về hướng bắc">
          <Icon name="compass" />
        </button>
        <button className="tool" onClick={() => mapRef.current?.flyTo(CITY.center, CITY.zoom)} aria-label="Về trung tâm Hà Nội">
          <Icon name="locate" />
        </button>
      </div>

      {selected && (
        <article className="detail" role="dialog" aria-label={signTitle(selected)}>
          <div className="detail__icon" dangerouslySetInnerHTML={{ __html: signMarkup(selected.type, selected.value) }} />
          <div className="detail__body">
            <div className="detail__top">
              <span className={`row__tag ${isCamera(selected) ? 'tag-camera' : 'tag-sign'}`}>
                {isCamera(selected) ? 'Camera' : 'Biển báo'}
              </span>
              <span className="detail__updated">Cập nhật {selected.updated}</span>
            </div>
            <h3>{signTitle(selected)}</h3>
            <p className="detail__place">{selected.road} · {selected.district}</p>
            <p className="detail__note">{selected.note}</p>
            <div className="detail__actions">
              <button className="btn btn--primary" onClick={() => makeRoute(selected)} disabled={routeBusy}>
                <Icon name="route" size={17} />
                {routeBusy ? 'Đang tính tuyến…' : 'Chỉ đường tới đây'}
              </button>
              <button className="btn btn--ghost" onClick={() => setSelected(null)}>Đóng</button>
            </div>
          </div>
          <button className="detail__close" onClick={() => setSelected(null)} aria-label="Đóng chi tiết">
            <Icon name="close" size={16} />
          </button>
        </article>
      )}

      {route && (
        <div className={`routecard ${route.national ? 'routecard--national' : ''}`}>
          <div className="routecard__icon"><Icon name="route" size={20} /></div>
          <div className="routecard__body">
            <strong>Tuyến đến {route.target.road}</strong>
            <span>
              {formatDistance(route.distance)} · {Math.max(1, Math.round(route.minutes))} phút
              {route.approx ? ' · ước tính' : route.national ? ` · ${trip?.source || 'OSRM + Valhalla (OSM)'}${trip?.traceStatus && trip.traceStatus !== 'full' ? ' · thiếu dữ liệu' : ''}` : ' · OSRM'}
              {route.national && trip ? ` · ${trip.signs.filter((s) => s.type === 'speed').length} biển · ${trip.signals.length} đèn · ${trip.lanes.length} làn` : ''}
            </span>
          </div>
          {route.national && trip && trip.traceStatus !== 'full' && (
            <button onClick={retryTrace} className="btn btn--ghost routecard__sim routecard__retry" disabled={tripRetrying}>
              {tripRetrying ? 'Đang tải lại…' : 'Thử lại dữ liệu OSM'}
            </button>
          )}
          {route.national && trip && (
            <button onClick={() => startTripSimulation()} className="btn btn--primary routecard__sim">
              <Icon name="route" size={15} />
              Mô phỏng tuyến
            </button>
          )}
          <button onClick={clearRoute} className="btn btn--ghost">Xoá tuyến</button>
        </div>
      )}

      {simActive && (
        <div className="simcard" role="status">
          <div className="simcard__icon"><Icon name="route" size={20} /></div>
          <div className="simcard__body">
            <strong>
              {simDone ? (isTripSim ? 'Đã đến nơi' : 'Mô phỏng test đã xong') : (isTripSim ? 'Mô phỏng tuyến OSM' : 'Mô phỏng test')}
              {' · '}{simData.start.short} → {simData.end.short}
            </strong>
            <div className="simcard__bar" aria-hidden="true">
              <span style={{ width: `${Math.min(100, Math.round((simTick?.progress ?? 0) * 100))}%` }} />
            </div>
            <span>
              {simTick
                ? `${n1(simTick.km)} / ${n1(simRunData.totalKm)} km · ${Math.round(simTick.speed)} km/h · giới hạn ${simTick.limit} · ${simTick.road}`
                : 'Đang chuẩn bị tuyến…'}
            </span>
          </div>
          <div className="simcard__actions">
            <button className="btn btn--primary" onClick={() => setDriveMode(true)}>Chế độ lái</button>
            {simDone ? (
              <button className="btn btn--ghost" onClick={restartSimulation}>Chạy lại</button>
            ) : (
              <button className="btn btn--ghost" onClick={() => setSimPaused((v) => !v)}>{simPaused ? 'Chạy tiếp' : 'Tạm dừng'}</button>
            )}
            <button className="btn btn--ghost" onClick={() => setShowSimReport(true)}>Báo cáo</button>
            <button className="simcard__close" onClick={stopSimulation} aria-label="Đóng mô phỏng">
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>
      )}

      {lane && <LaneGuide lane={lane} className="laneguide--map" />}

      {showSimReport && sim && (
        <div
          className="simreport-backdrop"
          onClick={(e) => { if (e.target === e.currentTarget) setShowSimReport(false) }}
        >
          <section className="simreport" role="dialog" aria-modal="true" aria-label={isTripSim ? 'Báo cáo tuyến OSM' : 'Báo cáo mô phỏng test'}>
            <header className="simreport__head">
              <div>
                <span className="simreport__eyebrow">{isTripSim ? 'Báo cáo tuyến toàn quốc · OSM' : 'Báo cáo mô phỏng test'}</span>
                <h2>{simData.start.ward} → {simData.end.ward}</h2>
                <p>
                  {simData.start.place} ({simData.start.address}) →{' '}
                  {simData.end.place} ({simData.end.address})
                </p>
              </div>
              <button className="simreport__close" onClick={() => setShowSimReport(false)} aria-label="Đóng báo cáo">
                <Icon name="close" size={18} />
              </button>
            </header>

            <div className="simreport__stats">
              <div><strong>{n1(simRunData.totalKm)}</strong><span>km cung đường</span></div>
              <div><strong>{n1(simRunData.totalSec / 60)}</strong><span>phút mô phỏng</span></div>
              <div><strong>{Math.round(simRunData.avgKmh)}</strong><span>km/h trung bình</span></div>
              <div><strong>{Math.round(simRunData.topKmh)}</strong><span>km/h cao nhất</span></div>
            </div>

            <h3>Tốc độ giới hạn trên cung đường</h3>
            <div className="simreport__scroll">
              <table className="simreport__table">
                <thead>
                  <tr><th>Km</th><th>Đoạn đường</th><th>Giới hạn</th><th>Nguồn</th></tr>
                </thead>
                <tbody>
                  {simRunData.segments.map((s) => (
                    <tr key={s.id}>
                      <td className="simreport__km" data-label="Km">
                        {n1(s.fromKm)}–{n1(s.toKm)}
                      </td>
                      <td>
                        <strong>{s.road}</strong>
                        <em>{s.note}</em>
                      </td>
                      <td className="simreport__limit" data-label="Giới hạn">
                        {s.limit} km/h
                        {s.minLimit ? <small>tối thiểu {s.minLimit}</small> : null}
                      </td>
                      <td data-label="Nguồn"><span className="simreport__source">{s.source}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <h3>Biển báo trên cung đường</h3>
            <ul className="simreport__signs">
              {simData.signs.map((s) => (
                <li key={s.id}>
                  <span className="simreport__signicon" dangerouslySetInnerHTML={{ __html: signMarkup(s.type, s.value) }} />
                  <span className="simreport__signtext">
                    <strong>{s.title} · km {n1(s.km)}</strong>
                    <em>{s.road} · {s.note} · {s.source}</em>
                  </span>
                </li>
              ))}
            </ul>
            {simData.signals?.length ? (
              <p className="simreport__signals">
                Đèn tín hiệu (OSM):{' '}
                {simData.signals.map((s) => `${s.road} km ${n1(s.km)}`).join(' · ')}.
              </p>
            ) : null}

            <p className="simreport__note">{simData.note}</p>

            <div className="simreport__foot">
              <button className="btn btn--primary" onClick={restartSimulation}>
                <Icon name="route" size={17} />
                Chạy lại
              </button>
              <button className="btn btn--ghost" onClick={() => setShowSimReport(false)}>Đóng</button>
            </div>
          </section>
        </div>
      )}

      {driveMode && simActive && (
        <div className="drive" role="dialog" aria-label="Chế độ lái xe">
          <header className="drive__top">
            <div>
              <span className="drive__eyebrow">Chế độ lái xe · {isTripSim ? 'Tuyến OSM' : 'Mô phỏng'}</span>
              <strong>{simData.start.short} → {simData.end.short}</strong>
            </div>
          </header>

          {simDone ? (
            <div className="drive__done">
              <span className="drive__done-icon"><Icon name="route" size={30} /></span>
              <h2>Đã đến nơi</h2>
              <p>{simData.end.place} · {n1(simRunData.totalKm)} km · {n1(simRunData.totalSec / 60)} phút</p>
            </div>
          ) : (
            <>
              <div className={`drive__alert ${alert?.kind === 'over' ? 'is-over' : alert?.near ? 'is-sign' : 'is-next'}`} aria-live="polite">
                {alert ? (
                  <>
                    {alert.sign ? (
                      <span className="drive__alert-icon" dangerouslySetInnerHTML={{ __html: signMarkup(alert.sign.type, alert.sign.value) }} />
                    ) : (
                      <span className="drive__alert-icon drive__alert-icon--over"><Icon name="sign" size={28} /></span>
                    )}
                    <span className="drive__alert-text">
                      <em>{alert.kind === 'over' ? 'Cảnh báo tốc độ' : alert.near ? 'Sắp tới biển' : 'Biển kế tiếp'}</em>
                      <strong>{alert.title}</strong>
                      <span>{alert.sub}</span>
                    </span>
                    {alert.remaining != null && (
                      <span className="drive__alert-dist">{formatDistance(alert.remaining)}</span>
                    )}
                  </>
                ) : (
                  <span className="drive__alert-text">
                    <em>{nextLane ? 'Chuẩn bị rẽ' : 'Biển kế tiếp'}</em>
                    <strong>{nextLane ? nextLane.title : 'Sắp hết tuyến'}</strong>
                    <span>{nextLane ? `${hudRoad} · còn ${formatDistance(nextLane.remaining)}` : hudRoad}</span>
                  </span>
                )}
              </div>

              <div className="drive__grid">
                <div className="drive__speed">
                  <div className="drive__speed-row">
                    <strong>{hudSpeed}</strong><span>km/h</span>
                  </div>
                  <div className="drive__limit">
                    <span className="drive__limit-ring"><b>{hudLimit}</b><i>km/h</i></span>
                    <span>
                      <strong>{hudSpeeding ? 'Vượt giới hạn' : 'Trong giới hạn'}</strong>
                      <em>Giới hạn trên đoạn này</em>
                    </span>
                  </div>
                </div>

                <div className="drive__side">
                  <div className="drive__road">
                    <span>Đang chạy trên</span>
                    <strong>{hudRoad}</strong>
                  </div>
                  <div className="drive__progress">
                    <div className="drive__bar" aria-hidden="true">
                      <span style={{ width: `${Math.min(100, Math.round((simTick?.progress ?? 0) * 100))}%` }} />
                    </div>
                    <div className="drive__meta">
                      <span>{n1(simTick?.km ?? 0)} / {n1(simRunData.totalKm)} km</span>
                      <span>
                        còn {n1(Math.max(0, simRunData.totalKm - (simTick?.km ?? 0)))} km ·{' '}
                        {Math.max(1, Math.ceil((simTick?.remainingSec ?? simRunData.totalSec) / 60))} phút
                      </span>
                    </div>
                  </div>
                  {lane && <LaneGuide lane={lane} />}
                </div>
              </div>
            </>
          )}

          <footer className="drive__controls">
            {simDone ? (
              <>
                <button className="drive__btn drive__btn--primary" onClick={restartSimulation}>Chạy lại</button>
                <button className="drive__btn" onClick={() => setShowSimReport(true)}>Xem báo cáo</button>
              </>
            ) : (
              <>
                <button className="drive__btn drive__btn--primary" onClick={() => setSimPaused((v) => !v)}>
                  {simPaused ? 'Chạy tiếp' : 'Tạm dừng'}
                </button>
                <button className="drive__btn" onClick={() => setShowSimReport(true)}>Báo cáo</button>
              </>
            )}
            <button className="drive__btn drive__btn--ghost" onClick={() => setDriveMode(false)}>Về bản đồ</button>
          </footer>
        </div>
      )}

      <div className="hint">
        <Icon name="pin" size={14} />
        Chạm vào biển báo để xem chi tiết
      </div>
    </div>
  )
}
