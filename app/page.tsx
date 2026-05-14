'use client'

import { useEffect } from 'react'

export default function Home() {
  useEffect(() => {
    // Lucide icons
    const tryLucide = () => {
      const w = window as any
      if (w.lucide) {
        w.lucide.createIcons()
      } else {
        setTimeout(tryLucide, 100)
      }
    }
    tryLucide()

    // Nav scroll
    const nav = document.getElementById('nav')
    const onScroll = () => {
      if (window.scrollY > 20) nav?.classList.add('scrolled')
      else nav?.classList.remove('scrolled')
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()

    // Mobile menu
    const ham = document.getElementById('hamburger')
    const mm = document.getElementById('mobileMenu')
    const toggleMenu = () => mm?.classList.toggle('open')
    ham?.addEventListener('click', toggleMenu)
    mm?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => mm?.classList.remove('open')))

    // Reveal on scroll
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    document.querySelectorAll('.reveal').forEach(el => io.observe(el))

    // Counter animation
    const counterIO = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return
        const el = e.target as HTMLElement
        counterIO.unobserve(el)
        const target = parseFloat(el.dataset.count || '0')
        const dec = parseInt(el.dataset.decimals || '0', 10)
        const dur = 1700
        const start = performance.now()
        const ease = (t: number) => 1 - Math.pow(1 - t, 3)
        const tick = (now: number) => {
          const p = Math.min((now - start) / dur, 1)
          const v = target * ease(p)
          el.textContent = dec ? v.toFixed(dec) : Math.floor(v).toLocaleString('es-CO')
          if (p < 1) requestAnimationFrame(tick)
          else el.textContent = dec ? target.toFixed(dec) : target.toLocaleString('es-CO')
        }
        requestAnimationFrame(tick)
      })
    }, { threshold: 0.4 })
    document.querySelectorAll('.count').forEach(el => counterIO.observe(el))

    // Particles
    const canvas = document.getElementById('particles') as HTMLCanvasElement
    let rafId: number
    if (canvas) {
      const ctx = canvas.getContext('2d')!
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      let W = 0, H = 0
      let pts: { x: number; y: number; vx: number; vy: number; r: number; c: string }[] = []
      const isMobile = () => window.innerWidth < 768

      function resize() {
        W = window.innerWidth; H = window.innerHeight
        canvas.width = W * dpr; canvas.height = H * dpr
        canvas.style.width = W + 'px'; canvas.style.height = H + 'px'
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
        const N = isMobile() ? 80 : 150
        pts = []
        for (let i = 0; i < N; i++) {
          pts.push({
            x: Math.random() * W, y: Math.random() * H,
            vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
            r: Math.random() * 1.4 + 0.4,
            c: Math.random() < 0.55 ? 'rgba(255,255,255,' : 'rgba(120,200,255,',
          })
        }
      }
      resize()
      window.addEventListener('resize', resize)

      let mouseX = -9999, mouseY = -9999
      window.addEventListener('mousemove', e => { mouseX = e.clientX; mouseY = e.clientY })
      window.addEventListener('mouseleave', () => { mouseX = -9999; mouseY = -9999 })

      function draw() {
        ctx.clearRect(0, 0, W, H)
        const linkDist = isMobile() ? 90 : 130
        for (let i = 0; i < pts.length; i++) {
          const p = pts[i]
          p.x += p.vx; p.y += p.vy
          if (p.x < -20) p.x = W + 20; else if (p.x > W + 20) p.x = -20
          if (p.y < -20) p.y = H + 20; else if (p.y > H + 20) p.y = -20
        }
        for (let i = 0; i < pts.length; i++) {
          for (let j = i + 1; j < pts.length; j++) {
            const a = pts[i], b = pts[j]
            const dx = a.x - b.x, dy = a.y - b.y
            const d2 = dx * dx + dy * dy
            if (d2 < linkDist * linkDist) {
              const op = (1 - Math.sqrt(d2) / linkDist) * 0.18
              ctx.strokeStyle = 'rgba(80,160,255,' + op + ')'
              ctx.lineWidth = 0.6
              ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
            }
          }
          const a = pts[i]
          const mdx = a.x - mouseX, mdy = a.y - mouseY
          const md2 = mdx * mdx + mdy * mdy
          if (md2 < 180 * 180) {
            const op = (1 - Math.sqrt(md2) / 180) * 0.35
            ctx.strokeStyle = 'rgba(124,216,232,' + op + ')'
            ctx.lineWidth = 0.8
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouseX, mouseY); ctx.stroke()
          }
        }
        for (const p of pts) {
          ctx.fillStyle = p.c + '0.55)'
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill()
        }
        rafId = requestAnimationFrame(draw)
      }
      draw()
    }

    // Calculator
    const fmt = (n: number) => '$ ' + Math.round(n).toLocaleString('es-CO')
    const m2El = document.getElementById('m2') as HTMLInputElement
    const m2ValEl = document.getElementById('m2Val')
    const priceOut = document.getElementById('priceOut')
    const basePart = document.getElementById('basePart')
    const extrasPart = document.getElementById('extrasPart')
    const srvRow = document.getElementById('srvRow')
    const extrasEl = document.getElementById('extras')

    if (m2El && m2ValEl && priceOut && basePart && extrasPart && srvRow && extrasEl) {
      let srv = 'basica', mult = 1
      const extrasState: Record<string, number> = {}
      const PRICE_PER_M2 = 1600

      function update() {
        const p = ((+m2El.value - +m2El.min) / (+m2El.max - +m2El.min)) * 100
        m2El.style.setProperty('--p', p + '%')
        if (m2ValEl) m2ValEl.textContent = m2El.value
        const base = +m2El.value * PRICE_PER_M2 * mult
        let extraSum = 0
        Object.values(extrasState).forEach(v => extraSum += v)
        const srvLabel: Record<string, string> = { basica: 'Básica', profunda: 'Profunda', mudanza: 'Mudanza', oficinas: 'Oficinas' }
        const firstChild = basePart!.parentNode?.children[0] as HTMLElement
        if (firstChild) firstChild.textContent = `Servicio ${srvLabel[srv]} · ${m2El.value} m²`
        basePart!.textContent = fmt(base)
        extrasPart!.textContent = fmt(extraSum)
        priceOut!.textContent = fmt(base + extraSum)
      }

      m2El.addEventListener('input', update)
      srvRow.querySelectorAll('.toggle-btn').forEach(btn => {
        btn.addEventListener('click', () => {
          srvRow.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'))
          btn.classList.add('active')
          srv = (btn as HTMLElement).dataset.srv || 'basica'
          mult = +((btn as HTMLElement).dataset.mult || '1')
          update()
        })
      })
      extrasEl.querySelectorAll('.extra').forEach(el => {
        el.addEventListener('click', () => {
          const key = (el as HTMLElement).dataset.extra || ''
          if (extrasState[key]) {
            delete extrasState[key]
            el.classList.remove('checked')
          } else {
            extrasState[key] = +((el as HTMLElement).dataset.price || '0')
            el.classList.add('checked')
          }
          update()
        })
      })
      update()
    }

    // Mesh gradient drift
    const mesh = document.getElementById('mesh')
    let meshInterval: ReturnType<typeof setInterval>
    if (mesh) {
      let mi = 0
      const positions = [
        [20, 30, 80, 40, 50, 80],
        [70, 20, 30, 60, 60, 85],
        [40, 70, 80, 30, 20, 50],
        [60, 40, 20, 70, 80, 30],
      ]
      meshInterval = setInterval(() => {
        mi = (mi + 1) % positions.length
        const [a, b, c, d, ef, f] = positions[mi]
        mesh.style.setProperty('--mx1', a + '%')
        mesh.style.setProperty('--my1', b + '%')
        mesh.style.setProperty('--mx2', c + '%')
        mesh.style.setProperty('--my2', d + '%')
        mesh.style.setProperty('--mx3', ef + '%')
        mesh.style.setProperty('--my3', f + '%')
      }, 3500)
    }

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('scroll', onScroll)
      clearInterval(meshInterval)
      io.disconnect()
      counterIO.disconnect()
    }
  }, [])

  return (
    <>
      <canvas id="particles"></canvas>
      <div className="bg-fade"></div>

      {/* NAVBAR */}
      <nav className="nav" id="nav">
        <div className="wrap nav-inner">
          <a href="#top" className="logo" aria-label="LimpioGO">
            <span className="star" aria-hidden="true"></span>
            <span className="word">LimpioGO</span>
          </a>
          <div className="nav-links">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#para-pros">Para Pros</a>
            <a href="#precios">Precios</a>
            <a href="#descargar">Descargar</a>
          </div>
          <div className="nav-cta">
            <a href="#hero" className="btn btn-primary btn-sm">Empieza gratis <i data-lucide="arrow-right" className="ic"></i></a>
            <button className="hamburger" id="hamburger" aria-label="Abrir menú">
              <i data-lucide="menu"></i>
            </button>
          </div>
          <div className="mobile-menu glass" id="mobileMenu">
            <a href="#como-funciona">Cómo funciona</a>
            <a href="#para-pros">Para Pros</a>
            <a href="#precios">Precios</a>
            <a href="#descargar">Descargar</a>
            <a href="#hero" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-start' }}>Empieza gratis <i data-lucide="arrow-right" className="ic"></i></a>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section id="hero" className="hero">
        <div className="hero-bg" aria-hidden="true"></div>
        <div className="scanline" aria-hidden="true"></div>
        <div className="wrap">
          <div className="reveal">
            <span className="badge"><span className="dot"></span>🚀 Ya somos <b style={{ color: '#fff', fontWeight: 600, margin: '0 .2rem' }}>+2.400</b> servicios completados en Colombia</span>
          </div>
          <h1 className="h1 reveal d1" style={{ marginTop: '28px' }}>
            Tu hogar merece<br />
            <span className="grad-text">lo mejor del futuro.</span>
          </h1>
          <p className="lead reveal d2" style={{ marginTop: '26px', maxWidth: '640px' }}>
            LimpioGO conecta clientes con profesionales verificados usando IA.
            Reserva en 3 toques. Garantía 24h. Sin sorpresas.
          </p>
          <div className="hero-cta reveal d3">
            <a href="#calculadora" className="btn btn-primary btn-lg">Reservar ahora <i data-lucide="arrow-right" className="ic"></i></a>
            <a href="#como-funciona" className="btn btn-ghost btn-lg">Ver cómo funciona <i data-lucide="arrow-down" className="ic"></i></a>
          </div>

          <div className="hero-stats reveal d4">
            <div className="glass stat-card">
              <span className="ic-wrap"><i data-lucide="star"></i></span>
              <div><div className="val"><span className="count" data-count="4.9" data-decimals="1">0</span> / 5.0</div><div className="lab">rating promedio</div></div>
            </div>
            <div className="glass stat-card">
              <span className="ic-wrap"><i data-lucide="shield-check"></i></span>
              <div><div className="val"><span className="count" data-count="100">0</span>% verificados</div><div className="lab">pros con cédula</div></div>
            </div>
            <div className="glass stat-card">
              <span className="ic-wrap"><i data-lucide="zap"></i></span>
              <div><div className="val"><span className="count" data-count="8">0</span> min</div><div className="lab">tiempo promedio de match</div></div>
            </div>
          </div>

          <div className="hero-scroll reveal d5">
            <span className="arrow" aria-hidden="true"><i data-lucide="chevron-down"></i></span>
          </div>
        </div>
      </section>

      {/* STEPS */}
      <section id="como-funciona">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow reveal">Así de fácil</span>
            <h2 className="h2 reveal d1">Reservar nunca fue <span className="grad-text tight">tan rápido.</span></h2>
            <p className="lead reveal d2">Tres pasos. Cero fricción. Tu hogar limpio mientras tomas un café.</p>
          </div>
          <div className="steps">
            <div className="step-connector" aria-hidden="true"></div>
            <div className="glass step reveal d1">
              <div className="num">01</div>
              <i data-lucide="sparkles" className="ico"></i>
              <h3>Describe tu espacio</h3>
              <p>Tipo de servicio, m² y fecha. Nuestra IA te da un precio estimado en segundos.</p>
            </div>
            <div className="glass step reveal d2">
              <div className="num">02</div>
              <i data-lucide="users" className="ico"></i>
              <h3>Elige tu pro</h3>
              <p>Perfiles reales, ratings, fotos y verificación. Ve disponibilidad en vivo.</p>
            </div>
            <div className="glass step reveal d3">
              <div className="num">03</div>
              <i data-lucide="coffee" className="ico"></i>
              <h3>Relájate</h3>
              <p>Tu pro llega puntual. Lo sigues en el mapa. Pagas al terminar.</p>
            </div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="stats-strip" style={{ padding: '80px 0' }}>
        <div className="wrap">
          <div className="stats-grid">
            <div className="stat-big reveal">
              <div className="num">+<span className="count" data-count="2400">0</span></div>
              <div className="sub">servicios completados</div>
            </div>
            <div className="stat-big reveal d1">
              <div className="num">+<span className="count" data-count="380">0</span></div>
              <div className="sub">profesionales activos</div>
            </div>
            <div className="stat-big reveal d2">
              <div className="num"><span className="count" data-count="4.9" data-decimals="1">0</span>★</div>
              <div className="sub">rating promedio</div>
            </div>
            <div className="stat-big reveal d3">
              <div className="num">&lt; <span className="count" data-count="8">0</span> min</div>
              <div className="sub">tiempo de match IA</div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow reveal">Por qué LimpioGO es diferente</span>
            <h2 className="h2 reveal d1" style={{ maxWidth: '880px' }}>No somos una app de limpieza.<br /><span className="grad-text tight">Somos infraestructura para tu hogar.</span></h2>
          </div>
          <div className="features">
            <div className="glass feature reveal d1">
              <div className="fic"><i data-lucide="brain-circuit"></i></div>
              <h3>IA de matching</h3>
              <p>El sistema elige el top-3 de pros ideales para ti. No tú buscando, la IA encontrando.</p>
            </div>
            <div className="glass feature reveal d2">
              <div className="fic"><i data-lucide="map-pin"></i></div>
              <h3>Mapa en tiempo real</h3>
              <p>Ve exactamente dónde está tu pro. Minuto a minuto, hasta tu puerta.</p>
            </div>
            <div className="glass feature reveal d3">
              <div className="fic"><i data-lucide="shield-check"></i></div>
              <h3>Verificación biométrica</h3>
              <p>Cédula + selfie + antecedentes. Tu seguridad es innegociable.</p>
            </div>
            <div className="glass feature reveal d1">
              <div className="fic"><i data-lucide="message-square"></i></div>
              <h3>Chat + fotos antes/después</h3>
              <p>Comunicación directa con tu pro. Evidencia visual del trabajo realizado.</p>
            </div>
            <div className="glass feature reveal d2">
              <div className="fic"><i data-lucide="repeat"></i></div>
              <h3>Servicio recurrente</h3>
              <p>Configura y olvídate. Semanal, quincenal, mensual — siempre el mismo pro.</p>
            </div>
            <div className="glass feature reveal d3">
              <div className="fic"><i data-lucide="sparkle"></i></div>
              <h3>Garantía 24h sin preguntas</h3>
              <p>¿No quedaste feliz? Otro pro va gratis. Así de simple.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CALCULATOR */}
      <section id="calculadora">
        <div className="wrap">
          <div className="section-head">
            <span className="eyebrow reveal">Precios</span>
            <h2 className="h2 reveal d1">¿Cuánto cuesta limpiar <span className="grad-text tight">tu espacio?</span></h2>
            <p className="lead reveal d2">Calcúlalo en tiempo real. Sin registro.</p>
          </div>
          <div className="calc-wrap reveal d2" id="precios">
            <div className="calc-grid">
              <div>
                <div className="calc-field">
                  <div className="calc-label">
                    <span>Tamaño del espacio</span>
                    <span className="val"><span id="m2Val">60</span><small> m²</small></span>
                  </div>
                  <input id="m2" className="neon" type="range" min="20" max="300" step="5" defaultValue="60" />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '.78rem', color: 'var(--muted)', marginTop: '10px' }}>
                    <span>20 m²</span><span>300 m²</span>
                  </div>
                </div>
                <div className="calc-field">
                  <div className="calc-label"><span>Tipo de servicio</span></div>
                  <div className="toggle-row" id="srvRow">
                    <button className="toggle-btn active" data-srv="basica" data-mult="1">Básica</button>
                    <button className="toggle-btn" data-srv="profunda" data-mult="1.85">Profunda</button>
                    <button className="toggle-btn" data-srv="mudanza" data-mult="2.2">Mudanza</button>
                    <button className="toggle-btn" data-srv="oficinas" data-mult="1.3">Oficinas</button>
                  </div>
                </div>
                <div className="calc-field" style={{ marginBottom: 0 }}>
                  <div className="calc-label"><span>Extras</span></div>
                  <div className="extras" id="extras">
                    <label className="extra" data-extra="nevera" data-price="18000"><span className="box"></span>+ Nevera</label>
                    <label className="extra" data-extra="horno" data-price="15000"><span className="box"></span>+ Horno</label>
                    <label className="extra" data-extra="ventanas" data-price="22000"><span className="box"></span>+ Ventanas</label>
                    <label className="extra" data-extra="terraza" data-price="28000"><span className="box"></span>+ Terraza</label>
                  </div>
                </div>
              </div>
              <div className="result-panel">
                <div>
                  <div style={{ fontSize: '.78rem', letterSpacing: '.16em', textTransform: 'uppercase', color: '#A8B6D9', marginBottom: '8px' }}>Precio estimado</div>
                  <div className="price"><span className="cur">COP</span><span id="priceOut">$ 96.000</span></div>
                  <div className="meta" style={{ marginTop: '10px' }}>Precio final acordado con tu pro. Siempre transparente.</div>
                </div>
                <div className="breakdown" id="breakdown">
                  <div className="row"><span>Servicio básica · 60 m²</span><b id="basePart">$ 96.000</b></div>
                  <div className="row"><span>Extras</span><b id="extrasPart">$ 0</b></div>
                </div>
                <a href="#" className="btn btn-primary btn-lg" style={{ justifyContent: 'center' }}>Buscar pros para este precio <i data-lucide="arrow-right" className="ic"></i></a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PROS SPLIT */}
      <section id="para-pros">
        <div className="wrap">
          <div className="pros-split">
            <div>
              <div className="badge reveal" style={{ background: 'rgba(16,185,129,.1)', borderColor: 'rgba(16,185,129,.3)', color: '#A7F3D0' }}>
                <span className="dot"></span>💼 Para limpiadores profesionales
              </div>
              <h2 className="h2 reveal d1" style={{ marginTop: '24px' }}>Tú pones el talento.<br /><span className="grad-text tight">LimpioGO pone los clientes.</span></h2>
              <p className="lead reveal d2" style={{ marginTop: '22px' }}>Únete a la red de profesionales mejor pagados de Colombia. Tú decides tus horarios, tus zonas, tu precio.</p>
              <div className="pros-benefits">
                <div className="benefit reveal d1"><span className="b-ic"><i data-lucide="banknote"></i></span><div><strong>Hasta $2.500.000 COP/mes</strong><span>Los pros activos ganan más.</span></div></div>
                <div className="benefit reveal d2"><span className="b-ic"><i data-lucide="calendar-clock"></i></span><div><strong>Agenda 100% tuya</strong><span>Cuándo quieras, donde quieras.</span></div></div>
                <div className="benefit reveal d3"><span className="b-ic"><i data-lucide="wallet"></i></span><div><strong>Pagos semanales</strong><span>Garantizados. A tu cuenta.</span></div></div>
                <div className="benefit reveal d4"><span className="b-ic"><i data-lucide="trophy"></i></span><div><strong>Crece tu reputación</strong><span>Cada servicio cuenta.</span></div></div>
              </div>
              <a href="#" className="btn btn-green btn-lg reveal d4" style={{ marginTop: '30px' }}>Registrarme como Pro <i data-lucide="arrow-right" className="ic"></i></a>
            </div>

            <div className="pro-mock reveal d2">
              <div className="pm-head">
                <div className="av">
                  <div className="avatar">CR</div>
                  <div>
                    <div className="hello">Buenos días ☀️</div>
                    <div className="name">Carlos R.</div>
                  </div>
                </div>
                <span className="pm-badge"><i data-lucide="badge-check" style={{ width: '12px', height: '12px' }}></i>Pro Verificado</span>
              </div>
              <div className="pm-stats">
                <div className="pm-stat"><div className="lab">Activos</div><div className="val">3</div></div>
                <div className="pm-stat"><div className="lab">Completados</div><div className="val">47</div></div>
              </div>
              <div className="pm-earn">
                <div className="lab">Ganancia esta semana</div>
                <div className="val">$ 380.000 COP</div>
                <div className="pm-bar"><div></div></div>
                <div className="pm-bar-lab"><span>Meta: $ 600.000</span><span>62%</span></div>
              </div>
              <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px', borderRadius: '14px', background: 'rgba(0,0,0,.3)', border: '1px solid var(--glass-border)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'linear-gradient(180deg,rgba(6,182,212,.3),rgba(37,99,235,.1))', border: '1px solid rgba(6,182,212,.3)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <i data-lucide="bell" style={{ width: '18px', height: '18px', color: '#7CD8E8' }}></i>
                  </div>
                  <div>
                    <div style={{ fontFamily: "'Space Grotesk',sans-serif", fontWeight: 600, fontSize: '.92rem' }}>Nueva solicitud cerca</div>
                    <div style={{ fontSize: '.78rem', color: 'var(--muted)' }}>Chapinero · 80 m² · profunda</div>
                  </div>
                </div>
                <button className="btn btn-green btn-sm">Aceptar</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISION */}
      <section className="vision">
        <div className="mesh-bg" id="mesh" aria-hidden="true"></div>
        <div className="wrap">
          <div className="vision-inner">
            <span className="eyebrow reveal">Visión</span>
            <h2 className="h2 reveal d1"><span className="grad-text">Bogotá fue el comienzo.</span></h2>
            <p className="poem reveal d2">
              Cada hogar merece un espacio limpio. Cada profesional merece dignidad y buenos ingresos.
              Construimos el puente. Colombia → Medellín → Cali → Ciudad de México → Lima → Santiago → El mundo.
            </p>
            <div className="latam-map reveal d2" aria-hidden="true">
              <svg viewBox="0 0 600 340" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="gMap" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#1E3A8A" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#7C3AED" stopOpacity={0.2} />
                  </linearGradient>
                  <radialGradient id="gPulse" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#06B6D4" stopOpacity={0.7} />
                    <stop offset="100%" stopColor="#06B6D4" stopOpacity={0} />
                  </radialGradient>
                </defs>
                <path d="M 250,30 Q 290,25 310,40 Q 330,55 320,80 Q 340,90 345,110 Q 355,130 340,150 Q 360,165 355,190 Q 365,215 350,235 Q 345,255 325,265 Q 315,285 295,295 Q 280,315 260,310 Q 250,325 235,315 Q 215,300 220,275 Q 200,260 205,240 Q 195,220 210,205 Q 195,180 215,165 Q 205,140 225,125 Q 215,100 235,85 Q 225,60 250,55 Q 245,40 250,30 Z"
                  fill="url(#gMap)" stroke="rgba(255,255,255,.18)" strokeWidth={1} />
                <g stroke="rgba(6,182,212,.4)" strokeWidth={1} fill="none" strokeDasharray="3 4">
                  <path d="M 270,90 Q 320,140 250,180" opacity=".5" />
                  <path d="M 270,90 Q 200,150 240,250" opacity=".5" />
                  <path d="M 270,90 Q 360,80 420,120" opacity=".5" />
                  <path d="M 250,180 Q 290,220 290,280" opacity=".5" />
                </g>
                <g>
                  <circle cx={270} cy={90} r={14} fill="url(#gPulse)" />
                  <circle className="city-pulse" cx={270} cy={90} r={5} />
                  <text x={285} y={93} fill="#fff" fontFamily="Space Grotesk" fontSize={11} fontWeight={600}>Bogotá</text>
                  <circle cx={250} cy={60} r={10} fill="url(#gPulse)" />
                  <circle className="city-pulse" cx={250} cy={60} r={4} style={{ animationDelay: '.3s' }} />
                  <text x={200} y={55} fill="#cfe0ff" fontFamily="Space Grotesk" fontSize={10}>Medellín</text>
                  <circle cx={240} cy={120} r={10} fill="url(#gPulse)" />
                  <circle className="city-pulse" cx={240} cy={120} r={4} style={{ animationDelay: '.6s' }} />
                  <text x={200} y={135} fill="#cfe0ff" fontFamily="Space Grotesk" fontSize={10}>Cali</text>
                  <circle cx={100} cy={60} r={12} fill="url(#gPulse)" />
                  <circle className="city-pulse" cx={100} cy={60} r={4} style={{ animationDelay: '.9s' }} />
                  <text x={60} y={48} fill="#cfe0ff" fontFamily="Space Grotesk" fontSize={10}>CDMX</text>
                  <path d="M 100,60 Q 180,80 250,90" stroke="rgba(6,182,212,.45)" strokeWidth={1} strokeDasharray="3 4" fill="none" />
                  <circle cx={250} cy={200} r={10} fill="url(#gPulse)" />
                  <circle className="city-pulse" cx={250} cy={200} r={4} style={{ animationDelay: '1.2s' }} />
                  <text x={200} y={205} fill="#cfe0ff" fontFamily="Space Grotesk" fontSize={10}>Lima</text>
                  <circle cx={275} cy={290} r={10} fill="url(#gPulse)" />
                  <circle className="city-pulse" cx={275} cy={290} r={4} style={{ animationDelay: '1.5s' }} />
                  <text x={290} y={293} fill="#cfe0ff" fontFamily="Space Grotesk" fontSize={10}>Santiago</text>
                  <circle cx={410} cy={220} r={10} fill="url(#gPulse)" opacity={.7} />
                  <circle className="city-pulse" cx={410} cy={220} r={4} style={{ animationDelay: '1.8s' }} />
                  <text x={425} y={223} fill="#cfe0ff" fontFamily="Space Grotesk" fontSize={10}>São Paulo</text>
                  <path d="M 270,90 Q 350,150 410,220" stroke="rgba(124,58,237,.45)" strokeWidth={1} strokeDasharray="3 4" fill="none" />
                </g>
              </svg>
            </div>
            <div className="closer reveal d3">¿Quieres ser parte de esto?</div>
            <a href="#descargar" className="btn btn-primary btn-lg reveal d4">Únete ahora <i data-lucide="arrow-right" className="ic"></i></a>
          </div>
        </div>
      </section>

      {/* DOWNLOAD */}
      <section id="descargar" className="download">
        <svg className="circuit" viewBox="0 0 1200 600" preserveAspectRatio="none">
          <g stroke="rgba(6,182,212,.4)" strokeWidth={1} fill="none">
            <path d="M 0,100 L 200,100 L 220,80 L 400,80 L 420,100 L 600,100" />
            <path d="M 0,300 L 150,300 L 170,320 L 350,320 L 370,340 L 700,340" />
            <path d="M 1200,200 L 1000,200 L 980,180 L 800,180 L 780,160 L 600,160" />
            <path d="M 1200,500 L 900,500 L 880,480 L 700,480" />
            <circle cx={220} cy={80} r={3} fill="#06B6D4" />
            <circle cx={420} cy={100} r={3} fill="#06B6D4" />
            <circle cx={170} cy={320} r={3} fill="#7C3AED" />
            <circle cx={980} cy={180} r={3} fill="#06B6D4" />
            <circle cx={880} cy={480} r={3} fill="#7C3AED" />
          </g>
        </svg>
        <div className="wrap">
          <div className="dl-grid">
            <div>
              <span className="eyebrow reveal">Descarga</span>
              <h2 className="h2 reveal d1" style={{ marginTop: '14px' }}>Todo en <span className="grad-text tight">tu bolsillo.</span></h2>
              <p className="lead reveal d2" style={{ marginTop: '18px' }}>Disponible para iOS y Android. Gratis. Sin compromisos. Sin trampas.</p>
              <div className="store-btns reveal d3">
                <a href="#" className="store-btn">
                  <svg className="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" /></svg>
                  <div className="meta"><small>Descarga en</small><strong>App Store</strong></div>
                </a>
                <a href="#" className="store-btn">
                  <svg className="ic" viewBox="0 0 24 24" fill="currentColor"><path d="M3.609 1.814L13.792 12 3.61 22.186a.996.996 0 01-.61-.92V2.734a1 1 0 01.609-.92zm10.89 10.893l2.302 2.302-10.937 6.333 8.635-8.635zm3.205-3.206l2.733 1.583c.756.438.756 1.582 0 2.02l-2.732 1.582-2.554-2.554 2.553-2.554zM5.864 2.658L16.802 8.99l-2.301 2.302L5.864 2.658z" /></svg>
                  <div className="meta"><small>Disponible en</small><strong>Google Play</strong></div>
                </a>
              </div>
              <div className="qr-row reveal d4">
                <div className="qr" aria-hidden="true">
                  <svg viewBox="0 0 100 100">
                    <rect width="100" height="100" fill="#fff" />
                    <g fill="#040810">
                      <rect x="5" y="5" width="22" height="22" /><rect x="9" y="9" width="14" height="14" fill="#fff" /><rect x="13" y="13" width="6" height="6" />
                      <rect x="73" y="5" width="22" height="22" /><rect x="77" y="9" width="14" height="14" fill="#fff" /><rect x="81" y="13" width="6" height="6" />
                      <rect x="5" y="73" width="22" height="22" /><rect x="9" y="77" width="14" height="14" fill="#fff" /><rect x="13" y="81" width="6" height="6" />
                      <rect x="35" y="10" width="4" height="4" /><rect x="42" y="10" width="4" height="4" /><rect x="55" y="14" width="4" height="4" />
                      <rect x="32" y="20" width="4" height="4" /><rect x="48" y="22" width="4" height="4" /><rect x="60" y="20" width="4" height="4" />
                      <rect x="30" y="32" width="4" height="4" /><rect x="40" y="35" width="4" height="4" /><rect x="50" y="32" width="4" height="4" /><rect x="62" y="35" width="4" height="4" /><rect x="72" y="35" width="4" height="4" />
                      <rect x="10" y="35" width="4" height="4" /><rect x="18" y="42" width="4" height="4" />
                      <rect x="35" y="45" width="4" height="4" /><rect x="45" y="48" width="4" height="4" /><rect x="58" y="45" width="4" height="4" /><rect x="68" y="48" width="4" height="4" />
                      <rect x="32" y="55" width="4" height="4" /><rect x="42" y="58" width="4" height="4" /><rect x="52" y="55" width="4" height="4" /><rect x="65" y="58" width="4" height="4" /><rect x="78" y="55" width="4" height="4" />
                      <rect x="38" y="65" width="4" height="4" /><rect x="48" y="68" width="4" height="4" /><rect x="60" y="65" width="4" height="4" /><rect x="72" y="68" width="4" height="4" />
                      <rect x="35" y="78" width="4" height="4" /><rect x="48" y="82" width="4" height="4" /><rect x="60" y="78" width="4" height="4" /><rect x="72" y="82" width="4" height="4" /><rect x="85" y="78" width="4" height="4" />
                      <rect x="78" y="85" width="4" height="4" /><rect x="88" y="88" width="4" height="4" />
                    </g>
                  </svg>
                </div>
                <div className="qr-cap">Escanea con tu cámara para abrir la app en tu teléfono.</div>
              </div>
            </div>

            <div className="phones reveal d3" aria-hidden="true">
              <div className="phone phone-2">
                <div className="notch"></div>
                <div className="phone-screen">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 600, fontSize: '.82rem' }}>Tu pro va en camino</div>
                    <span className="p-pill"><span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#10B981', display: 'inline-block' }}></span>En vivo</span>
                  </div>
                  <div className="p-map"></div>
                  <div className="p-card">
                    <div className="p-row">
                      <div className="p-av"></div>
                      <div style={{ flex: 1 }}>
                        <div className="t">María L.</div>
                        <div className="p-stars">★★★★★ <span style={{ color: 'var(--muted)' }}>4.9 · 142 servicios</span></div>
                      </div>
                      <span className="p-pill"><i data-lucide="check" style={{ width: '8px', height: '8px' }}></i>Verif.</span>
                    </div>
                    <div className="d" style={{ marginTop: '6px' }}>📍 A 1.2 km · llega en 8 min</div>
                  </div>
                  <div style={{ fontSize: '.66rem', color: 'var(--muted)', textAlign: 'center', marginTop: 'auto' }}>Pago al terminar · Garantía 24h</div>
                </div>
              </div>
              <div className="phone phone-1">
                <div className="notch"></div>
                <div className="phone-screen">
                  <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 600, fontSize: '.92rem' }}>Reservar servicio</div>
                  <div style={{ fontSize: '.7rem', color: 'var(--muted)', marginBottom: '6px' }}>3 toques · sin registro</div>
                  <div className="p-card">
                    <div className="t" style={{ marginBottom: '6px' }}>Tipo de servicio</div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                      <div style={{ padding: '8px', borderRadius: '8px', background: 'linear-gradient(180deg,rgba(37,99,235,.4),rgba(37,99,235,.1))', border: '1px solid rgba(6,182,212,.4)', fontSize: '.68rem', textAlign: 'center', fontWeight: 600 }}>Básica</div>
                      <div style={{ padding: '8px', borderRadius: '8px', background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', fontSize: '.68rem', textAlign: 'center', color: 'var(--muted)' }}>Profunda</div>
                    </div>
                  </div>
                  <div className="p-card">
                    <div className="t">Tamaño</div>
                    <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 700, fontSize: '1.1rem', margin: '4px 0' }}>80 m²</div>
                    <div style={{ height: '4px', borderRadius: '99px', background: 'rgba(255,255,255,.08)', overflow: 'hidden' }}><div style={{ width: '36%', height: '100%', background: 'linear-gradient(90deg,#06B6D4,#7C3AED)', borderRadius: '99px' }}></div></div>
                  </div>
                  <div className="p-card">
                    <div className="t">Precio estimado</div>
                    <div style={{ fontFamily: "'Space Grotesk'", fontWeight: 700, fontSize: '1.2rem', background: 'linear-gradient(120deg,#fff,#7CD8E8)', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent' }}>$ 128.000 COP</div>
                  </div>
                  <div className="p-cta">Buscar pros →</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="wrap">
          <div className="ft-grid">
            <div className="ft-brand">
              <div className="logo"><span className="star" aria-hidden="true"></span><span className="word">LimpioGO</span></div>
              <p>El marketplace de servicios de limpieza doméstica más avanzado de LATAM. El futuro de tu hogar, hoy.</p>
            </div>
            <div className="ft-col">
              <h4>Producto</h4>
              <ul>
                <li><a href="#como-funciona">Cómo funciona</a></li>
                <li><a href="#features">Features</a></li>
                <li><a href="#precios">Precios</a></li>
                <li><a href="#descargar">Descarga</a></li>
              </ul>
            </div>
            <div className="ft-col">
              <h4>Empresa</h4>
              <ul>
                <li><a href="#">Sobre nosotros</a></li>
                <li><a href="#">Carreras</a></li>
                <li><a href="#">Prensa</a></li>
                <li><a href="#">Contacto</a></li>
              </ul>
            </div>
            <div className="ft-col">
              <h4>Recursos</h4>
              <ul>
                <li><a href="#">Blog</a></li>
                <li><a href="#para-pros">Para Pros</a></li>
                <li><a href="#">Centro de ayuda</a></li>
                <li><a href="#">Estado</a></li>
              </ul>
            </div>
            <div className="ft-col">
              <h4>Legal</h4>
              <ul>
                <li><a href="#">Términos</a></li>
                <li><a href="#">Privacidad</a></li>
                <li><a href="#">Cookies</a></li>
                <li><a href="#">Seguridad</a></li>
              </ul>
            </div>
          </div>
          <div className="ft-divider"></div>
          <div className="ft-bottom">
            <div>© 2026 LimpioGO SAS · Bogotá, Colombia · Construido con ♥ para LATAM</div>
            <div className="ft-social">
              <a href="#" aria-label="Instagram">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" y1="6.5" x2="17.51" y2="6.5" /></svg>
              </a>
              <a href="#" aria-label="X / Twitter">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
              </a>
              <a href="#" aria-label="LinkedIn">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.063 2.063 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" /></svg>
              </a>
              <a href="#" aria-label="YouTube">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" /></svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </>
  )
}
