import React, { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, CaretDown, CastleTurret, Check, Circuitry,
  Copy, CornersOut, GlobeHemisphereWest, List, MapTrifold, MagnifyingGlass, Pause, Play, UsersThree, X
} from '@phosphor-icons/react'
import '@fontsource-variable/outfit/index.css'
import './style.css'
import members from './members.json'
import { projects } from './projects.js'

const application = 'https://apply.mine.w4ve.xyz/'
const wrapped = 'https://mine.w4ve.xyz/wrapped/'
const amigosPath = '/members/amigos-smp'
const amigosSource = '/sources/amigos-smp.json'
const currentPath = () => location.pathname.replace(/\/$/, '') || '/'
const routes = {
  '/': ['Home', 'Inicio'],
  '/members': ['Our members', 'Miembros'],
  '/projects': ['Projects', 'Proyectos'],
  '/about': ['About us', 'Nosotros'],
  '/wave-map': ['Wave Map', 'Mapa Wave']
}
const saved = localStorage.getItem('minewave-language')
const Language = createContext(0)
function useLanguage() {
  const lang = useContext(Language)
  return {lang, t: (en, es) => lang ? es : en}
}

function usePage() {
  const [page, setPage] = useState(() => ({path:currentPath(), firstPage:true}))
  useEffect(() => {
    const navigate = (destination, top) => {
      const show = () => {
        flushSync(() => setPage({path:destination, firstPage:false}))
        window.scrollTo({top, behavior:'instant'})
        document.querySelector('main').focus({preventScroll:true})
      }
      if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        document.startViewTransition(show)
      } else {
        show()
      }
    }
    const follow = e => {
      const link = e.target.closest('a[href^="/"]')
      if (!link || link.origin !== location.origin || link.target || link.hasAttribute('download') ||
          e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      if (link.pathname === page.path && !location.hash) {
        window.scrollTo({top:0})
        return
      }
      history.replaceState({top:window.scrollY}, '')
      history.pushState(null, '', link.href)
      navigate(currentPath(), 0)
    }
    const restore = e => {
      if (currentPath() !== page.path) navigate(currentPath(), e.state?.top ?? 0)
    }
    document.addEventListener('click', follow)
    window.addEventListener('popstate', restore)
    return () => {
      document.removeEventListener('click', follow)
      window.removeEventListener('popstate', restore)
    }
  }, [page.path])
  return page
}

function Brand() {
  return <a href="/" className="brand inline-flex items-center">
    <picture className="contents">
      <source media="(prefers-reduced-motion: no-preference)" srcSet="/mw-nav.gif" />
      <img src="/mw.png" alt="" width="52" height="52" />
    </picture>
    MineWave
  </a>
}

function Apply({ small = false }) {
  const {t} = useLanguage()
  return <a className={'btn primary ' + (small ? 'compact' : '')} href={application}>
    {small ? t('Apply', 'Postular') : t('Apply to join', 'Enviar solicitud')}
    <ArrowUpRight size={18} />
  </a>
}

function Header({ path, setLang }) {
  const {lang, t} = useLanguage()
  const [menu, setMenu] = useState('')
  const header = useRef(null)
  useLayoutEffect(() => setMenu(''), [path])
  useLayoutEffect(() => {
    const update = () => header.current.toggleAttribute('data-scrolled', window.scrollY > 12)
    update()
    window.addEventListener('scroll', update, {passive:true})
    return () => window.removeEventListener('scroll', update)
  }, [])
  useEffect(() => {
    const close = e => { if (!header.current.contains(e.target)) setMenu('') }
    const escape = e => { if (e.key === 'Escape') setMenu('') }
    document.addEventListener('pointerdown', close)
    document.addEventListener('focusin', close)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('focusin', close)
      document.removeEventListener('keydown', escape)
    }
  }, [])
  const toggle = key => setMenu(menu === key ? '' : key)
  return <header ref={header} onClick={e => { if (e.target.closest('a')) setMenu('') }}>
    <span className="nav-progress" key={path} aria-hidden="true" />
    <div className="wrap toolbar">
      <Brand />
      <nav id="navigation" className={menu === 'nav' ? 'open' : ''}>
        {Object.entries(routes).map(([href, text], i) => <a href={href} key={href} style={{'--order':i + 1}}
          aria-current={path === href ? 'page' : path.startsWith(href + '/') ? 'location' : undefined}>{text[lang]}</a>)}
      </nav>
      <div className="actions flex items-center">
        <div className="relative">
          <button className="language flex items-center gap-2" onClick={() => toggle('language')}
            aria-expanded={menu === 'language'} aria-label={t('Language', 'Idioma')}>
            {t('EN', 'ES')}<CaretDown size={12} />
          </button>
          {menu === 'language' && <div className="dropdown">
            {['English', 'Español'].map((name, i) => <button key={name} lang={i ? 'es' : 'en'} onClick={() => {
              setMenu('')
              localStorage.setItem('minewave-language', i ? 'es' : 'en')
              setLang(i)
            }}>{name}{i === lang && <Check size={18} />}</button>)}
          </div>}
        </div>
        <Apply small />
        <button className="mobile" aria-label={t('Menu', 'Menú')} aria-expanded={menu === 'nav'}
          aria-controls="navigation" onClick={() => toggle('nav')}>{menu === 'nav' ? <X size={18} /> : <List size={18} />}</button>
      </div>
    </div>
  </header>
}

function Wordmark() {
  return <h1 aria-label="MineWave">
    <span className="initial">M</span><span className="ending mine">ine</span>
    <span className="initial">W</span><span className="ending wave">ave</span>
    <svg className="monogram" viewBox="-2500 -525 5000 1050" aria-hidden="true">
      <defs>
        <linearGradient id="spectrum" gradientUnits="userSpaceOnUse" x1="-218" y1="-391" x2="218" y2="391">
          {['#ff1300','#ffed00','#00ff26','#00fff1','#1414ff','#ff00eb'].map((color,i) =>
            <stop key={color} offset={i/5} style={{'--ink':color}} />)}
        </linearGradient>
      </defs>
      <g stroke="url(#spectrum)" strokeLinejoin="round" strokeLinecap="round">
        <g className="logo-frame" fill="none">
          <path pathLength="1" d="M-66 440 L0 499 423 248 418 -231 187 -346" />
          <path pathLength="1" d="M72 -451 L0 -500 -424 -237 -424 237 -204 374" />
        </g>
        {/* Matching vertices let each colored stroke become its Outfit Bold glyph. */}
        <g fill="url(#spectrum)" strokeWidth="0">
          <path className="letter-m" d="M-862.5 370 L-862.5 -336 -750 -336 -501 52 -252 -336 -139.5 -336 -139.5 370 -296 370 -296 -21 -449 218 -553 218 -706 -21 -706 370 Z" />
          <path className="letter-w" d="M-105 -336 L122 370 245 370 379 -76 513 370 636 370 863 -336 708 -336 573 108 440.5 -336 318 -336 186 108 51 -336 Z" />
        </g>
      </g>
    </svg>
  </h1>
}

const slideTime = 5000

function Home({ select, selected, firstPage }) {
  const {lang, t} = useLanguage()
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const project = projects[index]
  const move = delta => setIndex(i => (i + delta + projects.length) % projects.length)

  useEffect(() => {
    if (paused || selected || projects.length < 2) return
    const timer = setTimeout(() => setIndex((index + 1) % projects.length), slideTime)
    return () => clearTimeout(timer)
  }, [index, paused, selected])

  return <>
    <section className="hero">
      {projects.map((scene, i) => (
        <img key={scene.image} className="scenery" aria-hidden={i !== index}
          fetchPriority={i === 0 ? 'high' : 'auto'} src={scene.image} alt={scene.alt[lang]} />
      ))}
      <div className="wrap text-center intro">
        {firstPage ? <Wordmark /> : <h1>MineWave</h1>}
        <p>{t('A Minecraft survival server for builders and technical players',
          'Construcción y Minecraft técnico en un mundo de supervivencia')}</p>
        <div className="flex flex-wrap justify-center hero-links">
          <a className="btn primary" href="/projects">{t('View projects', 'Ver proyectos')}<ArrowRight size={18} /></a>
          <a href="/wave-map" className="btn secondary"><MapTrifold size={18} />{routes['/wave-map'][lang]}</a>
        </div>
      </div>
      <div className="wrap rail">
        <button className="caption" onClick={() => select(project)} aria-haspopup="dialog" aria-live={paused ? 'polite' : 'off'}>
          <CornersOut size={18} />{project.title[lang]}
        </button>
        <a href="#overview" className="down" aria-label={routes['/about'][lang]}><ArrowDown size={18}/></a>
        <div className="slider flex items-center">
          <button aria-label={paused ? t('Play slideshow', 'Reanudar presentación') : t('Pause slideshow', 'Pausar presentación')}
            onClick={() => setPaused(!paused)}>
            {paused ? <Play size={18} weight="fill" /> : <Pause size={18} weight="fill" />}
          </button>
          <div className="progress flex items-center" aria-hidden="true">
            {index + 1}
            <span className="track">
              <i key={index} style={{animationDuration:slideTime+'ms',animationName:paused || selected ? 'none' : 'progress'}} />
            </span>
            {projects.length}
          </div>
          <button className="icon-button" aria-label={t('Previous scene', 'Escena anterior')} onClick={() => move(-1)}><ArrowLeft size={18} /></button>
          <button className="icon-button" aria-label={t('Next scene', 'Escena siguiente')} onClick={() => move(1)}><ArrowRight size={18} /></button>
        </div>
      </div>
    </section>
    <Overview />
    <section className="wrap community" id="community">
      <div className="section-head flex items-center justify-between">
        <h2>{routes['/members'][lang]}</h2>
        <a className="text-link" href="/members">{t('View all', 'Ver todos')}<ArrowRight size={18}/></a>
      </div>
      <Roster players={members.slice(0,8)} />
    </section>
  </>
}

function Overview() {
  const {lang, t} = useLanguage()
  const list = useRef(null)
  const highlights = [
    [Circuitry, t('Technical survival', 'Minecraft técnico'),
      'Lorem ipsum dolor sit amet, consectetur adipiscing elit.'],
    [CastleTurret, t('Architecture', 'Arquitectura'),
      'Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.'],
    [GlobeHemisphereWest, t('A shared world', 'Un mundo compartido'),
      'Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris.'],
    [UsersThree, t('Among friends', 'Entre amigos'),
      'Duis aute irure dolor in reprehenderit in voluptate velit esse cillum.']
  ]

  useLayoutEffect(() => {
    if (!window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Stagger cards that arrive together without delaying later rows on a slow scroll.
    const threshold = 0.35
    let nextStart = 0
    const observer = new IntersectionObserver(entries => {
      const now = performance.now()
      for (const {target, intersectionRatio} of entries) {
        if (intersectionRatio < threshold) continue
        observer.unobserve(target)
        nextStart = Math.max(nextStart, now)
        target.style.animationDelay = (nextStart - now) + 'ms'
        target.classList.replace('waiting', 'revealed')
        nextStart += 140
      }
    }, {threshold})
    for (const card of list.current.children) {
      card.classList.add('waiting')
      observer.observe(card)
    }
    return () => observer.disconnect()
  }, [])

  return <section className="overview" id="overview">
    <div className="wrap section-head flex items-center justify-between">
      <h2>{routes['/about'][lang]}</h2>
      <a className="text-link" href="/about">{t('Server details', 'Datos del servidor')}<ArrowRight size={18} /></a>
    </div>
    <ul className="highlights" ref={list}>
      {highlights.map(([Icon, heading, description], i) => <li key={i}>
        <Icon size={52} weight="duotone" aria-hidden="true" />
        <h3>{heading}</h3>
        <p lang="la" translate="no">{description}</p>
      </li>)}
    </ul>
  </section>
}

function ProjectPhoto({ project, select, current }) {
  const {lang} = useLanguage()
  return <button onClick={() => select(project)}
    className="project" aria-haspopup="dialog" data-current={current}>
    <img src={project.image} alt="" />
    <span className="project-label">
      <span className="project-title">{project.title[lang]}</span>
      {project.credit && <span className="credit">{project.credit[lang]}</span>}
    </span>
  </button>
}

function Projects({ select }) {
  const {lang, t} = useLanguage()
  const strip = useRef(null)
  const [index, setIndex] = useState(0)
  const move = delta => strip.current.children[index + delta]?.scrollIntoView({
    block:'nearest', inline:'center', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'
  })

  return <section className="gallery" aria-labelledby="projects-title">
    <div className="gallery-heading">
      <h1 id="projects-title">{routes['/projects'][lang]}</h1>
      <div className="gallery-controls">
        <button className="icon-button" disabled={!index} aria-label={t('Previous project', 'Proyecto anterior')}
          onClick={() => move(-1)}><ArrowLeft size={22} /></button>
        <button className="icon-button" disabled={index === projects.length - 1} aria-label={t('Next project', 'Proyecto siguiente')}
          onClick={() => move(1)}><ArrowRight size={22} /></button>
      </div>
    </div>
    <div className="project-strip" ref={strip} onScroll={({currentTarget}) => {
      const travel = currentTarget.scrollWidth - currentTarget.clientWidth
      setIndex(travel ? Math.round(currentTarget.scrollLeft / travel * (projects.length - 1)) : 0)
    }}>
      {projects.map((project, i) => <ProjectPhoto key={project.image} project={project} select={select} current={index === i} />)}
    </div>
  </section>
}

function Detail({ project, close }) {
  const {lang, t} = useLanguage()
  const dialog = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])
  return <dialog ref={dialog} onClose={close} aria-labelledby="detail-title"
    onClick={e => { if (e.target === dialog.current) dialog.current.close() }}>
    <figure>
      <img src={project.image} alt={project.alt[lang]} />
      <figcaption className="flex items-center justify-between">
        <div>
          <span id="detail-title">{project.title[lang]}</span>
          {project.credit && <span className="credit">{project.credit[lang]}</span>}
        </div>
        <button className="icon-button" onClick={() => dialog.current.close()} aria-label={t('Close', 'Cerrar')}><X size={18} /></button>
      </figcaption>
    </figure>
  </dialog>
}

function Roster({ players }) {
  return <div className="members grid">
    {players.map(m => <a key={m.slug} href={wrapped + '?p=' + encodeURIComponent(m.slug)}>
      <img src={'/heads/' + m.slug + '.png'} loading="lazy" width="72" height="72" alt="" />
      <span>{m.name}</span>
    </a>)}
  </div>
}

function MiningTable({ players, results }) {
  const {lang, t} = useLanguage()
  const format = new Intl.NumberFormat(lang ? 'es-ES' : 'en-US', {useGrouping:'always'})
  const total = players.reduce((sum, player) => sum + player.blocksMined, 0)
  return <table className="mining">
    <caption>{t('Dig-all scoreboard snapshot', 'Captura del marcador Dig-all')}</caption>
    <thead>
      <tr><th scope="col">#</th><th scope="col">{t('Player', 'Jugador')}</th><th scope="col">{t('Blocks mined', 'Bloques minados')}</th></tr>
    </thead>
    <tbody>
      {results.map(player => <tr key={player.name}>
        <td>{player.rank}</td>
        <th scope="row" translate="no">{player.name}</th>
        <td>{format.format(player.blocksMined)}</td>
      </tr>)}
    </tbody>
    <tfoot>
      <tr><th scope="row" colSpan={2}>{t('Server total', 'Total del servidor')}</th><td>{format.format(total)}</td></tr>
    </tfoot>
  </table>
}

function Members({ path }) {
  const {lang, t} = useLanguage()
  const amigos = path === amigosPath
  const [search, setSearch] = useState('')
  const [players, setPlayers] = useState(amigos ? null : members)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (!amigos) return
    fetch(amigosSource)
      .then(response => response.json())
      .then(data => setPlayers(data.players.sort((a,b) => b.blocksMined - a.blocksMined)
        .map((player, i) => ({...player, rank:i + 1}))))
      .catch(() => setFailed(true))
  }, [amigos])

  const query = search.toLowerCase().trim()
  const results = players?.filter(player => player.name.toLowerCase().includes(query))
  const placeholder = amigos ? t('Search players', 'Buscar jugadores') : t('Search members', 'Buscar miembros')
  return <section className="directory spread">
    <div className="tools">
      <h1>{amigos ? t('Blocks mined', 'Bloques minados') : routes['/members'][lang]}</h1>
      <div className="servers" role="group" aria-label={t('Server', 'Servidor')}>
        <a href="/members" aria-current={!amigos ? 'page' : undefined}>MineWave</a>
        <a href={amigosPath} aria-current={amigos ? 'page' : undefined}>Amigos SMP</a>
      </div>
      <label className="search flex gap-3 items-center">
        <MagnifyingGlass size={18}/>
        <input type="search" aria-label={placeholder} placeholder={placeholder}
          value={search} onChange={e => setSearch(e.target.value)} />
      </label>
      <span className="count" aria-live="polite">
        {players && (query ? t(results.length + ' of ' + players.length, results.length + ' de ' + players.length)
          : players.length + (amigos ? t(' players', ' jugadores') : t(' members', ' miembros')))}
      </span>
      {amigos ? <a className="text-link" href={amigosSource} download>{t('Download JSON', 'Descargar JSON')}<ArrowDown size={18}/></a>
        : <a className="text-link" href={wrapped}>MineWave Wrapped<ArrowUpRight size={18}/></a>}
    </div>
    {failed ? <p role="alert">{t('Could not load the scoreboard.', 'No se pudo cargar el marcador.')}</p>
      : !players ? <p role="status">{t('Loading scores…', 'Cargando resultados…')}</p>
      : !results.length ? <p>{t('No matching players. Try another name.', 'No hay coincidencias. Prueba con otro nombre.')}</p>
      : amigos ? <MiningTable players={players} results={results} /> : <Roster players={results} />}
  </section>
}

const carpetRules = {
  accurateBlockPlacement: true,
  antiCheatDisabled: true,
  antiSpamDisabled: true,
  commandCameraMode: true,
  commandPlayer: true,
  ctrlQCraftingFix: true,
  essentialCarefulBreak: true,
  fakePlayerNamePrefix: 'bot_',
  instantBlockUpdaterReintroduced: true,
  lagFreeSpawning: true,
  maxEntityCollisions: 0,
  missingTools: true,
  optimizedTNT: true,
  reloadFakePlayers: true,
  simulationDistance: 17,
  stackableShulkersInPlayerInventories: true,
  viewDistance: 17,
  xpNoCooldown: true,
  yeetUpdateSuppressionCrash: true
}

function CarpetRules() {
  const {t} = useLanguage()
  const [status, setStatus] = useState('')
  const rules = Object.entries(carpetRules)
  useEffect(() => {
    if (!status) return
    const timer = setTimeout(() => setStatus(''), 2500)
    return () => clearTimeout(timer)
  }, [status])

  async function copyRules() {
    try {
      await navigator.clipboard.writeText(rules.map(([name, value]) => name + ' = ' + value).join('\n'))
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
  }

  return <section className="carpet">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2>{t('Carpet rules', 'Reglas de Carpet')}</h2>
      <button type="button" className="text-link" onClick={copyRules} aria-live="polite">
        {status === 'copied' ? <><Check size={18} />{t('Copied', 'Copiado')}</>
          : <><Copy size={18} />{t('Copy rules', 'Copiar reglas')}</>}
      </button>
    </div>
    {status === 'failed' && <p role="alert">{t('Select the rules below to copy them manually.', 'Selecciona las reglas para copiarlas manualmente.')}</p>}
    <dl className="rule-list" translate="no">
      {rules.map(([name, value]) => <div key={name}>
        <dt>{name.split(/(?=[A-Z])/).map((part, i) => <React.Fragment key={i}>{i > 0 && <wbr />}{part}</React.Fragment>)}</dt>
        <dd>{String(value)}</dd>
      </div>)}
    </dl>
  </section>
}

function About({ select }) {
  const {lang, t} = useLanguage()
  return <>
    <section className="about spread">
      <div className="intro">
        <h1>{routes['/about'][lang]}</h1>
        <p>{t('MineWave is both a technical and aesthetic server where we primarily focus on learning, making progress, and having a good time with friends.',
          'MineWave es un servidor tanto técnico como estético en el que nos centramos en aprender, progresar y pasar un buen rato con amigos.')}</p>
        <div className="flex items-center flex-wrap gap-6">
          <Apply />
          <a className="text-link" href="/members">{t('Meet our members', 'Conoce a los miembros')}<ArrowRight size={18} /></a>
        </div>
      </div>
      <ProjectPhoto project={projects[1]} select={select} />
    </section>
    <div className="wrap server-info">
      <section className="server-details">
        <h2>MineWave SMP</h2>
        <dl className="server-facts">
          <div><dt>{t('Version', 'Versión')}</dt><dd>Minecraft 1.21 · Fabric</dd></div>
          <div><dt>{t('Hosting', 'Alojamiento')}</dt><dd>Hetzner · {t('Finland', 'Finlandia')}</dd></div>
          <div>
            <dt>{t('World seed', 'Semilla del mundo')}</dt>
            <dd><code>200047</code> <small>{t('Generated in 1.16', 'Generado en 1.16')}</small></dd>
          </div>
        </dl>
        <h3>{t('History', 'Historia')}</h3>
        <p>{t('MineWave started on Aternos on January 19, 2020. We’ve played on our second world since November 13, 2020.',
          'MineWave nació en Aternos el 19 de enero de 2020. Desde el 13 de noviembre de 2020 jugamos en nuestro segundo mundo.')}</p>
        <h3>{t('How to join', 'Cómo unirte')}</h3>
        <p>{t('MineWave is a private server with a whitelist. Apply through the ', 'MineWave es un servidor privado con lista de acceso. Envía tu solicitud mediante el ')}
          <a href={application}>{t('application form', 'formulario')}</a>
          {t(' or in the #apply channel on Discord. You can join once we accept your application.',
            ' o en el canal #apply de Discord. Podrás entrar cuando aceptemos tu solicitud.')}</p>
      </section>
      <CarpetRules />
    </div>
  </>
}

function WaveMap({ select }) {
  const {lang, t} = useLanguage()
  return <section className="map spread">
    <div className="intro">
      <h1>{routes['/wave-map'][lang]}</h1>
      <p>{t('The live server map isn’t available yet', 'El mapa del servidor en vivo aún no está disponible')}</p>
      <a className="btn primary" href="/projects">{t('View projects', 'Ver proyectos')}<ArrowRight size={18} /></a>
    </div>
    <ProjectPhoto project={projects[0]} select={select} />
  </section>
}

function App() {
  const {path, firstPage} = usePage()
  const [lang, setLang] = useState(() => (saved || navigator.language).startsWith('es') ? 1 : 0)
  const [selected, select] = useState(null)
  useLayoutEffect(() => {
    document.documentElement.lang = lang ? 'es' : 'en'
    document.title = (path === amigosPath ? 'Amigos SMP' : routes[path]?.[lang] || '404') + ' · MineWave'
  }, [lang, path])
  useLayoutEffect(() => select(null), [path])
  const Page = { '/': Home, '/projects': Projects, '/members': Members, [amigosPath]: Members, '/about': About, '/wave-map': WaveMap }[path]
  return <Language.Provider value={lang}>
    <Header path={path} setLang={setLang} />
    <main key={path} tabIndex={-1}>{Page ? <Page path={path} select={select} selected={selected} firstPage={firstPage} /> : <div className="wrap missing"><h1>404</h1><a href="/" className="text-link">{routes['/'][lang]} <ArrowRight /></a></div>}</main>
    <footer>
      <div className="wrap flex flex-wrap gap-6">
        <a href="/about">{routes['/about'][lang]}</a>
        <a className="inline-flex items-center gap-1" href={wrapped}>Wrapped <ArrowUpRight size={18} /></a>
        <a className="inline-flex items-center gap-1" href={application}>{lang ? 'Postular' : 'Apply'} <ArrowUpRight size={18} /></a>
      </div>
    </footer>
    {selected && <Detail project={selected} close={() => select(null)} />}
  </Language.Provider>
}

createRoot(document.getElementById('root')).render(<App />)