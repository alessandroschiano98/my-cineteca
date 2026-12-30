import { useEffect, useMemo, useState } from 'react';
import { personKey, movieDirectors, indexPeople, rankGenres } from './data/people.mjs';

let portraitsRequest;
const loadPortraits = () => portraitsRequest ||= import('./data/actor-photos.json').then(module => module.default);

const initials = name => name.split(/\s+/).filter(Boolean).map(part => part[0]).slice(0, 2).join('');
function ActorAvatar({ person, portrait, large = false }) {
  const [failed, setFailed] = useState(false);
  return <span className={`actor-avatar${large ? ' large' : ''}`} aria-hidden="true">{portrait && !failed ? <img src={portrait.image} alt="" width={large ? 160 : 56} height={large ? 160 : 56} loading={large ? 'eager' : 'lazy'} decoding="async" referrerPolicy="no-referrer" onError={() => setFailed(true)}/> : initials(person.name)}</span>;
}

export function ActorPages({ route, actors, genres, Poster, onMovie, medium = 'film' }) {
  const [actorPhotos, setActorPhotos] = useState({});
  useEffect(() => { let active = true; loadPortraits().then(photos => { if (active) setActorPhotos(photos); }).catch(() => {}); return () => { active = false; }; }, []);
  const isTV = medium === 'series';
  const actorPrefix = isTV ? '#attore-tv/' : '#attore/';
  const directoryHref = isTV ? '#attori-tv' : '#attori';
  const collectionHref = isTV ? '#serie-tv' : '#catalogo';
  const noun = isTV ? 'serie TV' : 'film';
  const [query, setQuery] = useState('');
  const [order, setOrder] = useState('count');
  const [limit, setLimit] = useState(48);
  const actor = route.startsWith(actorPrefix) ? actors.find(person => person.key === route.slice(actorPrefix.length)) : null;
  const directory = useMemo(() => actors.filter(person => !query || personKey(person.name).includes(personKey(query))).sort((a, b) => order === 'name' ? a.name.localeCompare(b.name, 'it') : b.movies.length - a.movies.length || a.name.localeCompare(b.name, 'it')), [actors, query, order]);
  if (route.startsWith(actorPrefix) && !actor) return <section className="people-page"><a className="text-button" href={directoryHref}>← Tutti gli attori</a><h1>Attore non trovato.</h1><p className="muted">Puoi cercare un altro nome tra quelli del catalogo.</p></section>;
  if (actor) {
    const films = [...actor.movies].sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'it'));
    return <section className="people-page actor-profile"><a className="text-button" href={directoryHref}>← Tutti gli attori</a><div className="actor-profile-heading"><ActorAvatar key={actor.key} person={actor} portrait={actorPhotos[actor.key]} large/><div><p className="eyebrow">{isTV?'I VOLTI DELLE MIE SERIE':'I VOLTI DELLA MIA CINETECA'}</p><h1>{actor.name}</h1><p className="muted"><strong>{films.length}</strong> {isTV?(films.length===1?'serie presente':'serie presenti'):(films.length===1?'film presente':'film presenti')} nella collezione · {Math.min(...films.map(m => m.year))} — {Math.max(...films.map(m => m.year))}</p></div></div><p className="actor-scope">{isTV?'Le serie della mia collezione in cui recita. Ogni serie conta una volta, anche con più stagioni.':'I film della mia cineteca in cui recita, dal più recente. Sono esclusi i ruoli di solo doppiaggio.'}</p>{actorPhotos[actor.key] && <p className="actor-photo-credit">Foto: <a href={actorPhotos[actor.key].source} target="_blank" rel="noreferrer">{actorPhotos[actor.key].credit} ↗</a></p>}<div className="movie-grid">{films.map(movie => <button className="movie-card" key={movie.id} onClick={() => onMovie(movie)}><div className="poster-wrap"><Poster movie={movie}/><span className="card-open">↗</span></div><div className="movie-info"><div className="movie-meta"><span>{genres[movie.genres[0]] || movie.genres[0]}</span><span>{movie.year}</span></div><h3>{movie.title}</h3><p>{movie.director || movie.creators?.join(', ')}</p></div></button>)}</div></section>;
  }
  return <section className="people-page"><a className="text-button" href={collectionHref}>← Torna alla collezione</a><p className="eyebrow">I VOLTI DI QUESTE STORIE</p><h1>Segui un volto.<br/><em>{isTV?'Ritrova le sue serie.':'Ritrova i suoi film.'}</em></h1><p className="actor-scope">{isTV?'Attori e attrici delle serie TV che ho visto. Scegli un nome per scoprire le serie presenti nella mia collezione.':'Attori e attrici che recitano nei film della cineteca, esclusi i ruoli di solo doppiaggio. Scegli un nome per esplorare la mia selezione.'}</p><div className="actor-search-row"><label className="search"><span aria-hidden="true">⌕</span><input aria-label="Cerca attori e attrici" placeholder="Cerca un attore o un'attrice…" value={query} onChange={e => { setQuery(e.target.value); setLimit(48); }}/>{query && <button aria-label="Cancella ricerca attori" onClick={() => { setQuery(''); setLimit(48); }}>×</button>}</label><select aria-label="Ordina attori" value={order} onChange={e => { setOrder(e.target.value); setLimit(48); }}><option value="count">Più presenti</option><option value="name">Nome: A — Z</option></select></div><p className="actor-result-count" aria-live="polite">{directory.length} nomi nella collezione</p><div className="actor-directory">{directory.slice(0, limit).map(person => <a key={person.key} className="actor-tile" href={`${actorPrefix}${person.key}`}><ActorAvatar person={person} portrait={actorPhotos[person.key]}/><span><strong>{person.name}</strong><small>{person.movies.length} {noun} nella collezione</small></span><span className="actor-tile-arrow" aria-hidden="true">↗</span></a>)}</div>{!directory.length && <div className="empty"><h3>Nessun nome trovato.</h3><p>Prova con un altro nome o cognome.</p></div>}{limit < directory.length && <div className="load-more"><button className="button" onClick={() => setLimit(limit + 48)}>Altri volti, altre storie ＋</button></div>}</section>;
}

export function CinemaStats({ movies, actors, genres, onGenre }) {
  const directors = useMemo(() => indexPeople(movies, movieDirectors).filter(director => director.key !== 'neriparenti').slice(0, 5), [movies]);
  const genreRanking = useMemo(() => rankGenres(movies).slice(0, 3), [movies]);
  const topActors = actors.filter(actor => !['christiandesica', 'massimoboldi'].includes(actor.key)).slice(0, 10);
  function rankingRow(name, count, index, max, href, onClick) {
    const content = <><span className="rank-number">{String(index + 1).padStart(2, '0')}</span><span className="rank-person"><span className="rank-name">{name}</span><span className="rank-track" aria-hidden="true"><span style={{ width: `${count / max * 100}%` }}/></span></span><span className="rank-count">{count}<small>film</small></span></>;
    return href ? <a className="rank-row" key={name} href={href} onClick={onClick}>{content}</a> : <div className="rank-row" key={name}>{content}</div>;
  }
  return <section className="cinema-stats" id="il-mio-cinema"><div className="heading"><div><p className="eyebrow">LE STORIE CHE SCELGO</p><h2>Il mio <em>cinema.</em></h2></div><p>Una collezione racconta anche chi la guarda.</p></div><p className="stats-intro">I volti, le firme e i generi che ritornano più spesso tra i miei {movies.length} film. Un piccolo ritratto dei miei gusti, che cambia insieme alla cineteca.</p><div className="taste-columns"><div className="taste-panel"><div className="taste-heading"><h3>I volti che ritornano</h3><span>TOP 10 ATTORI</span></div>{topActors.map((actor, index) => rankingRow(actor.name, actor.movies.length, index, topActors[0].movies.length, `#attore/${actor.key}`))}<a className="text-button" href="#attori">Esplora tutti gli attori ↗</a></div><div className="taste-panel"><div className="taste-heading"><h3>Dietro la macchina da presa</h3><span>TOP 5 REGISTI</span></div>{directors.map((director, index) => rankingRow(director.name, director.movies.length, index, directors[0].movies.length))}</div><div className="taste-panel"><div className="taste-heading"><h3>Le mie atmosfere</h3><span>TOP 3 GENERI</span></div>{genreRanking.map((genre, index) => rankingRow(genres[genre.name] || genre.name, genre.count, index, genreRanking[0].count, '#catalogo', () => onGenre(genre.name)))}<p className="taste-note">Classifiche personalizzate basate sui cast e sulle regie registrati. Per gli attori contano solo le interpretazioni, esclusi i doppiaggi. Un film può appartenere a più generi; le regie condivise contano per ciascun regista. A parità, ordine alfabetico.</p></div></div></section>;
}
