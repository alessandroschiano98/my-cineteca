import { useCallback, useEffect, useRef, useState } from 'react';
import './style/CinemaIntro.css';

const SESSION_KEY = 'visiology:intro-seen:v1';
const DURATION = 3900;

function shouldShowIntro() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const params = new URLSearchParams(window.location.search);
  if (params.has('gestione')) return false;
  if (params.get('intro') === '1') return true;
  try { return sessionStorage.getItem(SESSION_KEY) !== '1'; }
  catch { return true; }
}

export default function CinemaIntro() {
  const [visible, setVisible] = useState(shouldShowIntro);
  const [wordmarkFailed, setWordmarkFailed] = useState(false);
  const overlay = useRef(null);
  const skip = useRef(null);
  const finish = useCallback(() => {
    try { sessionStorage.setItem(SESSION_KEY, '1'); } catch { /* Storage can be disabled. */ }
    setVisible(false);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    const content = [...document.getElementById('root').children]
      .filter(node => node !== overlay.current)
      .map(node => ({ node, inert: node.inert, hidden: node.getAttribute('aria-hidden') }));
    for (const { node } of content) { node.inert = true; node.setAttribute('aria-hidden', 'true'); }
    document.body.style.overflow = 'hidden';
    skip.current?.focus({ preventScroll: true });
    const timer = window.setTimeout(finish, DURATION);
    const onKey = event => { if (event.key === 'Escape') { event.preventDefault(); finish(); } };
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = event => { if (event.matches) finish(); };
    window.addEventListener('keydown', onKey);
    motion.addEventListener('change', onMotion);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
      motion.removeEventListener('change', onMotion);
      document.body.style.overflow = previousOverflow;
      for (const { node, inert, hidden } of content) {
        node.inert = inert;
        if (hidden === null) node.removeAttribute('aria-hidden'); else node.setAttribute('aria-hidden', hidden);
      }
      if (previousFocus instanceof HTMLElement && previousFocus !== document.body && previousFocus.isConnected) {
        previousFocus.focus({ preventScroll: true });
      } else {
        document.querySelector('header .brand')?.focus({ preventScroll: true });
      }
    };
  }, [visible, finish]);

  if (!visible) return null;
  return <div className="cinema-intro" ref={overlay} role="dialog" aria-modal="true" aria-label="Introduzione a VISIOLOGY">
    <div className="cinema-intro__ambience" aria-hidden="true"/>
    <div className="cinema-intro__frame" aria-hidden="true"/>
    <div className="cinema-intro__top"><span>UNO SGUARDO PERSONALE</span><span className="cinema-intro__edition">FILM · SERIE · STORIE</span></div>
    <div className="cinema-intro__stage" aria-hidden="true">
      <div className="cinema-intro__beam"/>
      <div className="cinema-intro__halo"/>
      <div className="cinema-intro__eye">{!wordmarkFailed && <img src="/visiology-wordmark.svg" alt="" decoding="async" onError={() => setWordmarkFailed(true)}/>}</div>
      <div className="cinema-intro__wordmark">{wordmarkFailed ? <span>VISIOLOGY</span> : <img src="/visiology-wordmark.svg" alt="" decoding="async" onError={() => setWordmarkFailed(true)}/>}</div>
      <p className="cinema-intro__tagline">CERTI FILM TI RESTANO DENTRO.</p>
    </div>
    <div className="cinema-intro__bottom"><span>LA MIA COLLEZIONE. LA TUA PROSSIMA STORIA.</span><button ref={skip} onClick={finish} className="cinema-intro__skip">Salta intro <span aria-hidden="true">↗</span></button></div>
  </div>;
}
