import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'
import maplibregl from 'maplibre-gl'
import { CITY, SIGNS, TRAFFIC, TRAFFIC_LEVELS, isCamera } from '../data/traffic.js'
import { SIM_TIME_SCALE } from '../data/simulation.js'
import { signMarkup } from './signMarkup.js'

const STYLES = {
  light: 'https://tiles.openfreemap.org/styles/liberty',
  dark: 'https://tiles.openfreemap.org/styles/dark'
}

const EMPTY = { type: 'FeatureCollection', features: [] }

// Hai biển cách nhau dưới ngưỡng này (theo pixel màn hình) sẽ gộp thành một cụm.
const CLUSTER_RADIUS = 46
const CLUSTER_MAX_ZOOM = 18.2
const MOBILE_MAX_WIDTH = 900

function matchesFilter(sign, f) {
  return f === 'all' || (f === 'traffic' ? false : f === 'camera' ? isCamera(sign) : !isCamera(sign))
}

function trafficGeoJSON() {
  return {
    type: 'FeatureCollection',
    features: TRAFFIC.map((t) => ({
      type: 'Feature',
      properties: {
        road: t.road,
        color: TRAFFIC_LEVELS[t.level].color,
        speed: t.speed,
        level: TRAFFIC_LEVELS[t.level].label
      },
      geometry: { type: 'LineString', coordinates: t.coords }
    }))
  }
}

const MapCanvas = forwardRef(function MapCanvas(
  { theme, mode3d, filter, selected, route, simActive, simRun, simPaused, simData, simRunner, simScale = SIM_TIME_SCALE, onSimTick, onSimEnd, onSelect, onMoveEnd, onUserPan },
  ref
) {
  const container = useRef(null)
  const mapRef = useRef(null)
  const markersRef = useRef(new Map())
  const clusterPoolRef = useRef([])
  const selectedRef = useRef(selected)
  const popupRef = useRef(null)
  const themeRef = useRef(theme)
  const appliedThemeRef = useRef(theme)
  const filterRef = useRef(filter)
  const onSelectRef = useRef(onSelect)
  const moveRef = useRef(onMoveEnd)
  const panRef = useRef(onUserPan)
  const mode3dRef = useRef(mode3d)
  const routeDataRef = useRef(EMPTY)
  const layersReadyRef = useRef(false)
  const trafficHandlersRef = useRef(false)
  const simActiveRef = useRef(simActive)
  const simPausedRef = useRef(simPaused)
  const simRef = useRef({ active: false, raf: null, timer: null, markers: [] })
  const simTickRef = useRef(onSimTick)
  const simEndRef = useRef(onSimEnd)
  const simDataRef = useRef(simData)
  const simRunnerRef = useRef(simRunner)
  const simScaleRef = useRef(simScale)
  const simLineRef = useRef(EMPTY)

  simActiveRef.current = simActive
  simPausedRef.current = simPaused
  simDataRef.current = simData
  simRunnerRef.current = simRunner
  simScaleRef.current = simScale
  simTickRef.current = onSimTick
  simEndRef.current = onSimEnd
  filterRef.current = filter
  onSelectRef.current = onSelect
  moveRef.current = onMoveEnd
  panRef.current = onUserPan
  mode3dRef.current = mode3d
  themeRef.current = theme
  selectedRef.current = selected

  useImperativeHandle(ref, () => ({
    flyTo(coords, zoom = 16.4) {
      mapRef.current?.flyTo({ center: coords, zoom, pitch: 55, bearing: -18, duration: 1400, essential: true })
    },
    zoomIn() { mapRef.current?.zoomIn() },
    zoomOut() { mapRef.current?.zoomOut() },
    resetNorth() { mapRef.current?.easeTo({ bearing: 0, pitch: mode3dRef.current ? 55 : 0, duration: 700 }) },
    fitRoute(coords) {
      if (!coords?.length || !mapRef.current) return
      const bounds = coords.reduce((b, c) => b.extend(c), new maplibregl.LngLatBounds(coords[0], coords[0]))
      const narrow = window.innerWidth <= MOBILE_MAX_WIDTH
      mapRef.current.fitBounds(bounds, {
        padding: narrow
          ? { top: 110, bottom: 210, left: 20, right: 20 }
          : { top: 150, bottom: 230, left: 430, right: 390 },
        maxZoom: 15.6,
        pitch: narrow ? 0 : 45,
        duration: 1200
      })
    }
  }))

  function applyMode3d(map) {
    if (!map.getLayer('navi-buildings')) return
    map.setLayoutProperty('navi-buildings', 'visibility', mode3dRef.current ? 'visible' : 'none')
    map.setPaintProperty('navi-buildings', 'fill-extrusion-opacity', themeRef.current === 'dark' ? 0.9 : 0.82)
    map.setPaintProperty(
      'navi-buildings',
      'fill-extrusion-color',
      themeRef.current === 'dark' ? '#243352' : '#e7ded1'
    )
  }

  function setupLayers(map) {
    const firstLabel = map.getStyle().layers.find((l) => l.type === 'symbol')?.id
    const dark = themeRef.current === 'dark'

    if (!map.getSource('traffic')) {
      map.addSource('traffic', { type: 'geojson', data: trafficGeoJSON() })
    }
    if (!map.getLayer('traffic-glow')) {
      map.addLayer(
        {
          id: 'traffic-glow',
          type: 'line',
          source: 'traffic',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 9, 16, 20],
            'line-opacity': 0.18,
            'line-blur': 3
          }
        },
        firstLabel
      )
    }
    if (!map.getLayer('traffic-line')) {
      map.addLayer(
        {
          id: 'traffic-line',
          type: 'line',
          source: 'traffic',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: {
            'line-color': ['get', 'color'],
            'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4, 16, 8],
            'line-opacity': 0.92
          }
        },
        firstLabel
      )
    }

    if (!map.getSource('route')) {
      map.addSource('route', { type: 'geojson', data: routeDataRef.current })
    }
    if (!map.getLayer('route-casing')) {
      map.addLayer(
        {
          id: 'route-casing',
          type: 'line',
          source: 'route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': dark ? '#0b1220' : '#ffffff', 'line-width': 9, 'line-opacity': 0.85 }
        },
        firstLabel
      )
    }
    if (!map.getLayer('route-line')) {
      map.addLayer(
        {
          id: 'route-line',
          type: 'line',
          source: 'route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': dark ? '#60a5fa' : '#2563eb', 'line-width': 5.5, 'line-opacity': 1 }
        },
        firstLabel
      )
    }

    if (!map.getSource('sim-route')) {
      map.addSource('sim-route', { type: 'geojson', data: EMPTY })
    }
    if (!map.getLayer('sim-route-casing')) {
      map.addLayer(
        {
          id: 'sim-route-casing',
          type: 'line',
          source: 'sim-route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': dark ? '#0b1220' : '#ffffff', 'line-width': 11, 'line-opacity': 0.9 }
        },
        firstLabel
      )
    }
    if (!map.getLayer('sim-route-line')) {
      map.addLayer(
        {
          id: 'sim-route-line',
          type: 'line',
          source: 'sim-route',
          layout: { 'line-cap': 'round', 'line-join': 'round' },
          paint: { 'line-color': dark ? '#c4b5fd' : '#7c3aed', 'line-width': 6.5, 'line-opacity': 1 }
        },
        firstLabel
      )
    }

    // Nhà 3D riêng: dùng được cho cả style sáng và tối (style tối không có lớp 3D sẵn).
    if (!map.getLayer('navi-buildings')) {
      map.addLayer(
        {
          id: 'navi-buildings',
          type: 'fill-extrusion',
          source: 'openmaptiles',
          'source-layer': 'building',
          minzoom: 13.5,
          filter: ['!=', ['get', 'hide_3d'], true],
          paint: {
            'fill-extrusion-color': dark ? '#243352' : '#e7ded1',
            'fill-extrusion-height': ['coalesce', ['get', 'render_height'], ['get', 'height'], 8],
            'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
            'fill-extrusion-opacity': dark ? 0.9 : 0.82,
            'fill-extrusion-vertical-gradient': true
          }
        },
        firstLabel
      )
    }
    if (map.getLayer('building-3d')) {
      map.setLayoutProperty('building-3d', 'visibility', 'none')
    }

    if (!map.getLayer('sky')) {
      map.addLayer({
        id: 'sky',
        type: 'sky',
        paint: {
          'sky-color': dark ? '#0b1220' : '#bfe3ff',
          'horizon-color': dark ? '#172036' : '#eaf4ff',
          'fog-color': dark ? '#101828' : '#f8fbff',
          'sky-horizon-blend': 0.55,
          'horizon-fog-blend': 0.6,
          'fog-ground-blend': 0.75
        }
      })
    }

    if (!trafficHandlersRef.current) {
      trafficHandlersRef.current = true
      map.on('click', 'traffic-line', (e) => {
        const f = e.features?.[0]
        if (!f) return
        const p = f.properties
        const node = document.createElement('div')
        node.className = 'map-popup'
        const title = document.createElement('strong')
        title.textContent = p.road
        const line = document.createElement('span')
        line.textContent = `${p.level} · ${p.speed} km/h`
        line.style.color = p.color
        node.append(title, line)
        popupRef.current?.remove()
        popupRef.current = new maplibregl.Popup({ closeButton: false, offset: 12 })
          .setLngLat(e.lngLat)
          .setDOMContent(node)
          .addTo(map)
      })
      map.on('mouseenter', 'traffic-line', () => { map.getCanvas().style.cursor = 'pointer' })
      map.on('mouseleave', 'traffic-line', () => { map.getCanvas().style.cursor = '' })
    }

    layersReadyRef.current = true
    applyMode3d(map)
    syncVisibility(map)
    syncRoute(map)
    syncSim(map)
    updatePadding(map)
    renderClusters()
  }

  function syncVisibility(map) {
    const f = filterRef.current
    const trafficVisible = f === 'all' || f === 'traffic'
    for (const id of ['traffic-line', 'traffic-glow']) {
      if (map.getLayer(id)) map.setLayoutProperty(id, 'visibility', trafficVisible ? 'visible' : 'none')
    }
    markersRef.current.forEach(({ el, sign }) => {
      const visible = f === 'all' || (f === 'traffic' ? false : f === 'camera' ? isCamera(sign) : !isCamera(sign))
      el.style.display = visible ? '' : 'none'
    })
  }

  function syncRoute(map) {
    const src = map.getSource('route')
    if (src) src.setData(routeDataRef.current)
  }

  function syncSim(map) {
    const src = map.getSource('sim-route')
    if (src) src.setData(simActiveRef.current ? simLineRef.current : EMPTY)
  }

  function clearSim() {
    const store = simRef.current
    if (store.raf) cancelAnimationFrame(store.raf)
    if (store.timer) clearTimeout(store.timer)
    for (const marker of store.markers) marker.remove()
    simRef.current = { active: false, raf: null, timer: null, markers: [] }
    simActiveRef.current = false
    simLineRef.current = EMPTY
    const map = mapRef.current
    if (map?.getSource('sim-route')) map.getSource('sim-route').setData(EMPTY)
  }

  function getClusterEntry(index) {
    let entry = clusterPoolRef.current[index]
    if (entry) return entry
    const el = document.createElement('button')
    el.type = 'button'
    el.className = 'marker-cluster'
    el.innerHTML = '<span class="marker-cluster__badge"><span class="marker-cluster__count"></span></span>'
    el.addEventListener('click', (e) => {
      e.stopPropagation()
      const current = clusterPoolRef.current[index]
      const map = mapRef.current
      if (!current?.ids?.length || !map) return
      const signs = current.ids.map((id) => SIGNS.find((s) => s.id === id)).filter(Boolean)
      if (!signs.length) return
      if (map.getZoom() >= CLUSTER_MAX_ZOOM - 0.15) {
        onSelectRef.current(signs[0])
        return
      }
      const bounds = signs.reduce((b, s) => b.extend(s.coords), new maplibregl.LngLatBounds(signs[0].coords, signs[0].coords))
      const narrow = window.innerWidth <= MOBILE_MAX_WIDTH
      map.fitBounds(bounds, {
        padding: narrow
          ? { top: 90, bottom: 60, left: 32, right: 32 }
          : { top: 150, bottom: 190, left: 430, right: 390 },
        maxZoom: CLUSTER_MAX_ZOOM,
        duration: 700
      })
    })
    entry = {
      el,
      countEl: el.querySelector('.marker-cluster__count'),
      ids: [],
      marker: new maplibregl.Marker({ element: el, anchor: 'center' }).setLngLat(CITY.center).addTo(mapRef.current)
    }
    clusterPoolRef.current[index] = entry
    return entry
  }

  // Gom các biển nằm gần nhau trên màn hình. Chạy lại mỗi khi bản đồ di chuyển
  // hoặc đổi bộ lọc. Ngưỡng gom bằng kích thước marker nên không còn cặp nào đè nhau.
  // Mobile: danh sách chiếm phần dưới (bản đồ đã co lại phía trên nó).
  // Khi danh sách mở, HUD được ẩn nên bản đồ dùng hết chiều ngang.
  // Khi danh sách thu gọn, HUD hiện bên phải nên đẩy tâm bản đồ sang trái.
  function updatePadding(map) {
    if (window.innerWidth > MOBILE_MAX_WIDTH) {
      map.setPadding({ top: 0, right: 0, bottom: 0, left: 0 })
      return
    }
    const sheetOpen = document.querySelector('.panel')?.classList.contains('is-open')
    const hud = document.querySelector('.hud')?.getBoundingClientRect()
    const w = window.innerWidth
    const right = sheetOpen || !hud ? 0 : Math.max(0, Math.min(w - 180, Math.round(w - hud.left + 8)))
    map.setPadding({ top: 60, right, bottom: 0, left: 0 })
  }

  function renderClusters() {
    const map = mapRef.current
    if (!map || !layersReadyRef.current) return
    const f = filterRef.current
    const selectedId = selectedRef.current?.id
    const groups = []
    let singles = 0

    markersRef.current.forEach(({ el, sign }) => {
      el.style.display = 'none'
      if (!matchesFilter(sign, f)) return
      const p = map.project(sign.coords)
      const group = groups.find((g) => Math.hypot(g.x - p.x, g.y - p.y) < CLUSTER_RADIUS)
      if (group) {
        group.signs.push(sign)
        const n = group.signs.length
        group.x = (group.x * (n - 1) + p.x) / n
        group.y = (group.y * (n - 1) + p.y) / n
      } else {
        groups.push({ x: p.x, y: p.y, signs: [sign] })
      }
    })

    for (const group of groups) {
      if (group.signs.length === 1) {
        const { el, sign } = markersRef.current.get(group.signs[0].id)
        el.style.display = ''
        el.classList.toggle('is-selected', sign.id === selectedId)
        continue
      }
      const entry = getClusterEntry(singles)
      const n = group.signs.length
      const lng = group.signs.reduce((sum, s) => sum + s.coords[0], 0) / n
      const lat = group.signs.reduce((sum, s) => sum + s.coords[1], 0) / n
      entry.marker.setLngLat([lng, lat])
      entry.ids = group.signs.map((s) => s.id)
      entry.countEl.textContent = String(n)
      entry.el.style.display = ''
      entry.el.setAttribute('aria-label', `Gom ${n} biển báo. Bấm để phóng to và xem từng biển.`)
      entry.el.title = `${n} biển báo trong khu vực này`
      singles += 1
    }

    for (let i = singles; i < clusterPoolRef.current.length; i += 1) {
      const entry = clusterPoolRef.current[i]
      entry.el.style.display = 'none'
      entry.ids = []
    }
  }

  useEffect(() => {
    if (mapRef.current) return
    const map = new maplibregl.Map({
      container: container.current,
      style: STYLES[theme],
      center: CITY.center,
      zoom: CITY.zoom,
      pitch: 55,
      bearing: -18,
      maxPitch: 70,
      antialias: true,
      attributionControl: false
    })
    mapRef.current = map
    map.addControl(new maplibregl.AttributionControl({ compact: true }), 'bottom-right')

    map.on('style.load', () => setupLayers(map))

    map.on('load', () => {
      SIGNS.forEach((sign) => {
        const el = document.createElement('button')
        el.type = 'button'
        el.className = `marker ${isCamera(sign) ? 'marker--camera' : 'marker--sign'}`
        el.setAttribute('aria-label', sign.road)
        el.innerHTML = `${isCamera(sign) ? '<span class="marker__pulse"></span>' : ''}<span class="marker__icon">${signMarkup(sign.type, sign.value)}</span>`
        el.addEventListener('click', (e) => {
          e.stopPropagation()
          onSelectRef.current(sign)
        })
        const marker = new maplibregl.Marker({ element: el, anchor: 'center' })
          .setLngLat(sign.coords)
          .addTo(map)
        markersRef.current.set(sign.id, { marker, sign, el })
      })
      syncVisibility(map)
      syncRoute(map)
      renderClusters()
      moveRef.current?.(CITY.center)
    })

    map.on('move', renderClusters)
    map.on('resize', renderClusters)

    map.on('moveend', () => {
      const c = map.getCenter()
      moveRef.current?.([c.lng, c.lat])
    })
    map.on('dragstart', () => panRef.current?.())
    map.on('click', () => popupRef.current?.remove())

    const ro = new ResizeObserver(() => {
      map.resize()
      updatePadding(map)
    })
    ro.observe(container.current)

    return () => {
      ro.disconnect()
      clearSim()
      map.remove()
      mapRef.current = null
      markersRef.current.clear()
      clusterPoolRef.current = []
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const data = simData
    const runner = simRunner
    if (!map || !simActive || !data || !runner) return
    simLineRef.current = {
      type: 'Feature',
      properties: {},
      geometry: { type: 'LineString', coordinates: data.coords }
    }
    simActiveRef.current = true
    syncSim(map)

    const store = { active: true, raf: null, timer: null, markers: [] }
    simRef.current = store
    const addMarker = (element, coords, opts = {}) => {
      const marker = new maplibregl.Marker({ element, anchor: 'center', ...opts }).setLngLat(coords).addTo(map)
      store.markers.push(marker)
      return marker
    }

    // Chờ danh sách thu gọn và bản đồ đổi kích thước (mobile) xong mới căn tuyến,
    // vì setPadding lúc đó sẽ dừng chuyển động fitBounds.
    const bounds = data.coords.reduce(
      (b, c) => b.extend(c),
      new maplibregl.LngLatBounds(data.coords[0], data.coords[0])
    )
    store.timer = setTimeout(() => {
      store.timer = null
      const narrow = window.innerWidth <= MOBILE_MAX_WIDTH
      map.fitBounds(bounds, {
        padding: narrow ? { top: 120, bottom: 150, left: 64, right: 40 } : { top: 120, bottom: 130, left: 400, right: 420 },
        maxZoom: 14.2,
        pitch: 0,
        bearing: 0,
        duration: 1100
      })
    }, 180)

    // Ở mức zoom xa, các biển gần nhau sẽ đè nhau: ưu tiên biển tốc độ quan trọng
    // (100, 50, 40) và giữ khoảng cách tối thiểu 34px giữa các biển đang hiển thị.
    const signEntries = data.signs.map((sign) => {
      const priority = sign.type === 'speed' ? (sign.value >= 100 ? 12 : sign.value <= 50 ? 11 : 9) : 4
      const el = document.createElement('div')
      el.className = 'marker marker--sim'
      el.innerHTML = `<span class="marker__icon">${signMarkup(sign.type, sign.value)}</span>`
      return { sign, el, priority, marker: addMarker(el, sign.coords) }
    })
    const layoutSigns = () => {
      const shown = []
      for (const entry of [...signEntries].sort((a, b) => b.priority - a.priority || a.sign.km - b.sign.km)) {
        const p = map.project(entry.sign.coords)
        if (shown.some((q) => Math.hypot(q.x - p.x, q.y - p.y) < 34)) continue
        shown.push({ x: p.x, y: p.y, entry })
      }
      const visible = new Set(shown.map((s) => s.entry))
      for (const entry of signEntries) entry.el.style.display = visible.has(entry) ? '' : 'none'
    }
    map.on('zoom', layoutSigns)
    map.on('resize', layoutSigns)
    layoutSigns()
    ;[[data.start, 'sim-place--start', 'bottom', [0, -14]], [data.end, 'sim-place--end', 'top', [0, 12]]]
      .forEach(([place, cls, anchor, offset]) => {
        const el = document.createElement('div')
        el.className = `sim-place ${cls}`
        el.textContent = place.short
        addMarker(el, place.coords, { anchor, offset })
      })

    const carEl = document.createElement('div')
    carEl.className = 'sim-car'
    carEl.innerHTML = '<span class="sim-car__pulse"></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5 20 21l-8-4.2L4 21 12 2.5z" fill="#fff"/></svg>'
    const car = addMarker(carEl, data.start.coords, { rotationAlignment: 'map' })

    const run = runner.run
    let tSim = 0
    let last = performance.now()
    let lastTick = 0

    const frame = (now) => {
      if (!store.active || simRef.current !== store) return
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000))
      last = now
      if (!simPausedRef.current) tSim = Math.min(run.totalSec, tSim + dt * simScaleRef.current)

      const state = runner.stateAt(tSim)
      car.setLngLat(state.coords)
      car.setRotation(state.bearing)

      const atEnd = tSim >= run.totalSec
      if (now - lastTick >= 120 || atEnd) {
        lastTick = now
        simTickRef.current?.(state)
      }
      if (atEnd) {
        store.raf = null
        simEndRef.current?.()
        return
      }
      store.raf = requestAnimationFrame(frame)
    }
    store.raf = requestAnimationFrame(frame)
    return () => {
      map.off('zoom', layoutSigns)
      map.off('resize', layoutSigns)
      clearSim()
    }
  }, [simActive, simRun, simData, simRunner, simScale])

  useEffect(() => {
    const map = mapRef.current
    if (!map || appliedThemeRef.current === theme) return
    appliedThemeRef.current = theme
    layersReadyRef.current = false
    map.setStyle(STYLES[theme])
  }, [theme])

  useEffect(() => {
    const map = mapRef.current
    if (!map || !map.getLayer('navi-buildings')) return
    applyMode3d(map)
    map.easeTo({ pitch: mode3d ? 55 : 0, duration: 700 })
  }, [mode3d])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    syncVisibility(map)
    renderClusters()
  }, [filter])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    markersRef.current.forEach(({ el, sign }) => {
      el.classList.toggle('is-selected', sign.id === selected?.id)
    })
    renderClusters()
    if (selected) {
      map.flyTo({
        center: [selected.coords[0], selected.coords[1]],
        zoom: Math.max(map.getZoom(), 16.6),
        offset: [0, 40],
        pitch: 55,
        duration: 1100,
        essential: true
      })
    }
  }, [selected])

  useEffect(() => {
    routeDataRef.current = route
      ? { type: 'Feature', properties: {}, geometry: { type: 'LineString', coordinates: route.coords } }
      : EMPTY
    if (mapRef.current) syncRoute(mapRef.current)
  }, [route])

  return <div ref={container} className="map" />
})

export default MapCanvas
