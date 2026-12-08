import { useEffect, useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, ChevronLeft, ChevronRight, Play, VolumeX } from 'lucide-react';

// The two exact tours supplied by the dealer. Mount only the active player so
// moving slides stops the previous video and avoids background streaming.
const tours = [
  {
    id: 'S5w-lD15gHY',
    slug: 'bmw-x1-2019',
    title: '2019 BMW X1 xDrive28i',
    label: 'CONFIDENT. CONNECTED. READY FOR MORE.',
    image: '/images/inventory/bmw-x1-2019/78039696_Image_1.jpg',
  },
  {
    id: '865McO71WQs',
    slug: 'toyota-venza-2024',
    title: '2024 Toyota Venza XLE',
    label: 'REFINED COMFORT. HYBRID POSSIBILITIES.',
    image: '/images/inventory/toyota-venza-2024/check-1-1.jpg',
  },
];
export default function VideoCarousel() {
  const [index, setIndex] = useState(0);
  const tour = tours[index];
  const [unavailable, setUnavailable] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const change = (direction: number) =>
    setIndex((current) => (current + direction + tours.length) % tours.length);
  function keyboard(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
      event.preventDefault();
      change(event.key === 'ArrowRight' ? 1 : -1);
    }
  }
  const parameters = new URLSearchParams({
    autoplay: '1',
    mute: '1',
    loop: '1',
    playlist: tour.id,
    playsinline: '1',
    controls: '1',
    rel: '0',
  });
  const source = `https://www.youtube-nocookie.com/embed/${tour.id}?${parameters}`;
  useEffect(() => {
    // A public, opaque reachability check catches blocked/offline connections.
    // It does not read cross-origin content or establish playback permission.
    let active = true;
    const controller = new AbortController();
    setUnavailable(false);
    fetch(source, { mode: 'no-cors', cache: 'force-cache', signal: controller.signal }).catch(
      () => {
        if (active) setUnavailable(true);
      },
    );
    return () => {
      active = false;
      controller.abort();
    };
  }, [source, attempt]);
  return (
    <section
      className="video-carousel"
      role="region"
      aria-roledescription="carousel"
      aria-label="Featured vehicle tours"
      onKeyDown={keyboard}
      tabIndex={0}
    >
      <div className="tour-topline">
        <span>
          <Play size={11} fill="currentColor" />
          THE VIRTUAL SHOWROOM
        </span>
        <span className="tour-live">
          <i />
          TAKE A CLOSER LOOK
        </span>
      </div>
      <div className="tour-player" style={{ backgroundImage: `url(${tour.image})` }}>
        {unavailable ? (
          <div className="tour-unavailable" role="status">
            <span>
              <Play size={25} />
            </span>
            <strong>The tour is a click away.</strong>
            <p>YouTube couldn’t load on this connection.</p>
            <a href={`https://www.youtube.com/watch?v=${tour.id}`} target="_blank" rel="noreferrer">
              Watch on YouTube <ArrowUpRight size={15} />
            </a>
            <button onClick={() => setAttempt((current) => current + 1)}>Retry video</button>
          </div>
        ) : (
          <iframe
            key={`${tour.id}-${attempt}`}
            id="featured-tour-player"
            className="hero-tour-frame"
            src={source}
            title={`${tour.title} — video tour`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
            onError={() => setUnavailable(true)}
          />
        )}
      </div>
      <div className="tour-caption">
        <div aria-live="polite" aria-atomic="true">
          <span className="tour-kicker">{tour.label}</span>
          <h2>{tour.title}</h2>
          <Link to={`/cars/${tour.slug}`}>
            Explore this vehicle <ArrowUpRight size={14} />
          </Link>
        </div>
        <div className="tour-arrows">
          <button
            onClick={() => change(-1)}
            aria-label="Previous car video"
            aria-controls="featured-tour-player"
          >
            <ChevronLeft size={21} />
          </button>
          <button
            onClick={() => change(1)}
            aria-label="Next car video"
            aria-controls="featured-tour-player"
          >
            <ChevronRight size={21} />
          </button>
        </div>
      </div>
      <div className="tour-bottom">
        <div className="tour-pagination">
          <span>
            {String(index + 1).padStart(2, '0')} <i>/ {String(tours.length).padStart(2, '0')}</i>
          </span>
          <div>
            {tours.map((item, i) => (
              <button
                key={item.id}
                aria-label={`Show ${item.title} video`}
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
              >
                <span />
              </button>
            ))}
          </div>
        </div>
        <a href={`https://www.youtube.com/watch?v=${tour.id}`} target="_blank" rel="noreferrer">
          Open on YouTube <ArrowUpRight size={12} />
        </a>
      </div>
      <p className="tour-playback-note">
        <VolumeX size={12} />
        Autoplays muted · Sound and playback controls are in the video.
      </p>
    </section>
  );
}
