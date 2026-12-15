import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, CaretDown, Check,
  Copy, CornersOut, List, MapTrifold, MagnifyingGlass, Pause, Play, X
} from '@phosphor-icons/react'
import '@fontsource-variable/outfit/index.css'
import './style.css'
import members from './members.json'
import { projects } from './projects.js'

const application = 'https://apply.mine.w4ve.xyz/'
const wrapped = 'https://mine.w4ve.xyz/wrapped/'
const path = location.pathname.replace(/\/$/, '') || '/'
const routes = {
  '/': ['Home', 'Inicio'],
  '/members': ['Our members', 'Miembros'],
  '/projects': ['Projects', 'Proyectos'],
  '/about': ['About us', 'Nosotros'],
  '/wave-map': ['Wave Map', 'Mapa Wave']
}
const saved = localStorage.getItem('minewave-language')
const lang = (saved || navigator.language).startsWith('es') ? 1 : 0
const t = (en, es) => lang ? es : en
document.documentElement.lang = t('en', 'es')
document.title = (routes[path]?.[lang] || '404') + ' · MineWave'

function Brand() {
  return <a href="/" className="brand inline-flex items-center">
    <img src="/mw.png" alt="" width="52" height="52" />MineWave
  </a>
}

function Apply({ small = false }) {
  return <a className={'btn primary ' + (small ? 'compact' : '')} href={application}>
    {small ? t('Apply', 'Postular') : t('Apply to join', 'Enviar solicitud')}
    <ArrowUpRight size={18} />
  </a>
}

function Header() {
  const [menu, setMenu] = useState('')
  const header = useRef(null)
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
  return <header ref={header}>
    <div className="wrap toolbar">
      <Brand />
      <nav id="navigation" className={menu === 'nav' ? 'open' : ''}>
        {Object.entries(routes).map(([href, text]) => <a href={href} key={href}
          aria-current={path === href ? 'page' : undefined}>{text[lang]}</a>)}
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
              if (i !== lang) location.reload()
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

function Home({ select, selected }) {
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
    <section className="hero scene">
      {projects.map((scene, i) => (
        <img key={scene.image} className="scenery" aria-hidden={i !== index}
          fetchPriority={i === 0 ? 'high' : 'auto'} src={scene.image} alt={scene.alt[lang]} />
      ))}
      <div className="wrap text-center intro">
        <Wordmark />
        <p>{t('A Minecraft survival server for builders and technical players',
          'Construcción y Minecraft técnico en un mundo de supervivencia')}</p>
        <div className="flex justify-center hero-links">
          <a className="btn primary" href="/projects">{t('View projects', 'Ver proyectos')}<ArrowRight size={18} /></a>
          <a href="/wave-map" className="btn secondary"><MapTrifold size={18} />{routes['/wave-map'][lang]}</a>
        </div>
      </div>
      <div className="wrap rail">
        <button className="caption" onClick={() => select(project)} aria-haspopup="dialog" aria-live={paused ? 'polite' : 'off'}>
          <CornersOut size={18} />{project.title[lang]}
        </button>
        <a href="#community" className="down" aria-label={routes['/members'][lang]}><ArrowDown size={18}/></a>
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
    <section className="wrap community" id="community">
      <div className="section-head flex items-center justify-between">
        <h2>{routes['/members'][lang]}</h2>
        <a className="text-link" href="/members">{t('View all', 'Ver todos')}<ArrowRight size={18}/></a>
      </div>
      <Roster players={members.slice(0,8)} />
    </section>
  </>
}

function Projects({ select }) {
  return <section className="gallery grid">
    <h1 className="sr-only">{routes[path][lang]}</h1>
    {projects.map(project => <button key={project.image} onClick={() => select(project)}
      className="project scene text-left" aria-haspopup="dialog">
      <img className="backdrop" src={project.image} alt="" />
      <span className="project-title">
        <span>{project.title[lang]}</span>
        <CornersOut size={18} />
      </span>
    </button>)}
  </section>
}

function Detail({ project, close }) {
  const dialog = useRef(null)
  useEffect(() => { dialog.current.showModal() }, [])
  return <dialog ref={dialog} onClose={close} aria-labelledby="detail-title"
    onClick={e => { if (e.target === dialog.current) dialog.current.close() }}>
    <figure>
      <img src={project.image} alt={project.alt[lang]} />
      <figcaption className="flex items-center justify-between">
        <span id="detail-title">{project.title[lang]}</span>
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

function Members() {
  const [search, setSearch] = useState('')
  const results = members.filter(m => m.name.toLowerCase().includes(search.toLowerCase().trim()))
  return <>
    <section className="members-top scene">
      <img className="backdrop" src={projects[0].image} alt="" />
      <div className="wrap"><h1>{routes[path][lang]}</h1></div>
    </section>
    <section className="wrap directory">
      <div className="tools flex items-center">
        <label className="search flex gap-3 items-center">
          <MagnifyingGlass size={18}/>
          <input type="search" aria-label={t('Search members', 'Buscar miembros')} placeholder={t('Search members', 'Buscar miembros')}
            value={search} onChange={e => setSearch(e.target.value)} />
        </label>
        <span className="count" aria-live="polite">
          {search.trim() ? t(`${results.length} of ${members.length}`, `${results.length} de ${members.length}`)
            : t(`${members.length} members`, `${members.length} miembros`)}
        </span>
        <a className="text-link ml-auto" href={wrapped}>MineWave Wrapped<ArrowUpRight size={18}/></a>
      </div>
      <Roster players={results} />
      {!results.length && <p>{t('No matching players. Try another name.', 'No hay coincidencias. Prueba con otro nombre.')}</p>}
    </section>
  </>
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

function About() {
  return <>
    <section className="about scene">
      <img className="backdrop" src={projects[1].image} alt="" />
      <div className="wrap">
        <h1>{routes[path][lang]}</h1>
        <p>{t('MineWave is both a technical and aesthetic server where we primarily focus on learning, making progress, and having a good time with friends.',
          'MineWave es un servidor tanto técnico como estético en el que nos centramos en aprender, progresar y pasar un buen rato con amigos.')}</p>
        <div className="flex items-center flex-wrap gap-6">
          <Apply />
          <a className="text-link" href="/members">{t('Meet our members', 'Conoce a los miembros')}<ArrowRight size={18} /></a>
        </div>
      </div>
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

function WaveMap() {
  return <section className="map scene">
    <img className="backdrop" src={projects[0].image} alt="" />
    <div className="wrap">
      <h1>{routes[path][lang]}</h1>
      <p>{t('The live server map isn’t available yet', 'El mapa del servidor en vivo aún no está disponible')}</p>
      <a className="btn primary" href="/projects">{t('View projects', 'Ver proyectos')}<ArrowRight size={18} /></a>
    </div>
  </section>
}

function App() {
  const [selected, select] = useState(null)
  const Page = { '/': Home, '/projects': Projects, '/members': Members, '/about': About, '/wave-map': WaveMap }[path]
  return <>
    <Header />
    <main>{Page ? <Page select={select} selected={selected} /> : <div className="wrap missing"><h1>404</h1><a href="/" className="text-link">{routes['/'][lang]} <ArrowRight /></a></div>}</main>
    <footer>
      <div className="wrap flex items-center flex-wrap justify-between gap-5">
        <Brand />
        <div className="flex flex-wrap gap-6">
          <a href="/about">{routes['/about'][lang]}</a>
          <a className="inline-flex items-center gap-1" href={wrapped}>Wrapped <ArrowUpRight size={18} /></a>
          <a className="inline-flex items-center gap-1" href={application}>{t('Apply', 'Postular')} <ArrowUpRight size={18} /></a>
        </div>
      </div>
    </footer>
    {selected && <Detail project={selected} close={() => select(null)} />}
  </>
}

createRoot(document.getElementById('root')).render(<App />)