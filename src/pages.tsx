import { useEffect, useState } from 'react';
import { Link, useSearchParams, useParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ShieldCheck,
  Search,
  SlidersHorizontal,
  CarFront,
  Wrench,
  Sparkles,
  Play,
  Heart,
  Gauge,
  Fuel,
  Settings2,
  Users,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Mail,
  Phone,
  RotateCcw,
} from 'lucide-react';
import CarCard from './components/CarCard';
import { useApp } from './lib/context';
import { dealer, emptyFilters, filterCars, money, services, type Filters } from './lib/data';
export function Home() {
  const { cars: allCars } = useApp();
  const cars = allCars.filter((c) => c.status === 'available');
  const [brand, setBrand] = useState(''),
    [budget, setBudget] = useState(''),
    [body, setBody] = useState('');
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="orange-line" /> YOUR NEXT CHAPTER STARTS HERE
            </div>
            <h1>
              More than a car.
              <br />A way <em>forward.</em>
              <svg viewBox="0 0 290 20" aria-hidden="true">
                <path d="M4 13Q145 -3 285 8M14 18Q148 5 267 14" />
              </svg>
            </h1>
            <p>
              Find a car you’ll love. Get the care it deserves.
              <br />
              We’re with you for every mile.
            </p>
            <div className="hero-buttons">
              <Link to="/cars" className="button orange">
                Explore our cars <ArrowUpRight size={19} />
              </Link>
              <Link to="/services" className="text-button">
                Discover our services <ArrowRight size={17} />
              </Link>
            </div>
            <div className="hero-trust">
              <ShieldCheck size={25} />
              <div>
                <strong className="trust-title">Explore freely. Decide confidently.</strong>
                <span>No sign-up needed to find your next car.</span>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <img
              src="/images/inventory/bmw-x1-2019/78039696_Image_1.jpg"
              alt="2019 BMW X1 xDrive28i supplied by Clemxod Auto"
              fetchPriority="high"
            />
            <div className="hero-image-label">
              <span className="live-dot" /> A LITTLE FREEDOM. A LOT OF POSSIBILITY.
            </div>
            <div className="floating-card">
              <span className="floating-icon">
                <ShieldCheck size={26} />
              </span>
              <div>
                <strong>Confidence comes standard.</strong>
                <span>Explore. Ask. Test drive. Decide.</span>
              </div>
              <ArrowUpRight size={19} />
            </div>
            <div className="image-counter">
              <span>THE ROAD AHEAD</span>
              <i />
            </div>
          </div>
        </div>
      </section>
      <section className="container search-section">
        <div className="search-panel">
          <div className="search-heading">
            <CarFront size={19} />
            <strong>Let’s find your perfect match.</strong>
            <span>Good things start with the right car.</span>
          </div>
          <form className="quick-search" action="/cars">
            <label>
              Make / brand
              <select name="brand" value={brand} onChange={(e) => setBrand(e.target.value)}>
                <option value="">All brands</option>
                {[...new Set(cars.map((c) => c.brand))].map((b) => (
                  <option key={b}>{b}</option>
                ))}
              </select>
            </label>
            <label>
              Body type
              <select name="body" value={body} onChange={(e) => setBody(e.target.value)}>
                <option value="">Any body type</option>
                <option>SUV</option>
                <option>Sedan</option>
              </select>
            </label>
            <label>
              Your budget
              <select name="budget" value={budget} onChange={(e) => setBudget(e.target.value)}>
                <option value="">Any price range</option>
                <option value="25000">Up to {money(25000)}</option>
                <option value="35000">Up to {money(35000)}</option>
                <option value="50000">Up to {money(50000)}</option>
              </select>
            </label>
            <button className="button dark" type="submit">
              <Search size={18} />
              Find my car <ArrowUpRight size={18} />
            </button>
          </form>
        </div>
      </section>
      <section className="container brand-section">
        <span>A WORLD OF POSSIBILITIES. BRANDS YOU TRUST.</span>
        <div className="brand-list">
          <b className="toyota">◉ TOYOTA</b>
          <b className="bmw">BMW</b>
          <b className="mercedes">
            ✧ <span>Mercedes-Benz</span>
          </b>
          <b className="lexus">Ⓛ LEXUS</b>
          <b className="honda">HONDA</b>
          <b className="ford">Ford</b>
        </div>
      </section>
      <section className="section inventory-section">
        <div className="container">
          <div className="section-heading">
            <div>
              <div className="eyebrow">HANDPICKED FOR YOUR NEXT ADVENTURE</div>
              <h2>
                Great cars. <span>Even better possibilities.</span>
              </h2>
            </div>
            <Link to="/cars" className="text-button">
              View all cars <ArrowUpRight size={19} />
            </Link>
          </div>
          <div className="inventory-tabs">
            <Link className="active" to="/cars">
              All vehicles <span>{cars.length}</span>
            </Link>
            <Link to="/cars?body=SUV">SUVs & crossovers</Link>
            <Link to="/cars?body=Sedan">Sedans</Link>
            <Link to="/cars?budget=30000">Under {money(30000)}</Link>
            <span className="inventory-note">
              <span className="live-dot" /> Something for every journey
            </span>
          </div>
          <div className="car-grid home-cars">
            {cars.slice(0, 3).map((car) => (
              <CarCard car={car} key={car.id} />
            ))}
          </div>
          <div className="sample-note">
            {cars.some((c) => c.sample)
              ? 'A preview of your showroom · Sample pricing, specifications and illustrative photos. Confirm all details with the dealer.'
              : 'Explore current inventory. Confirm availability with our team.'}
          </div>
        </div>
      </section>
      <section className="section container value-section">
        <div className="section-heading">
          <div>
            <div className="eyebrow">THE ROAD IS BETTER WITH THE RIGHT PEOPLE</div>
            <h2>
              Here for the car.
              <br />
              <span>And everything after.</span>
            </h2>
          </div>
          <p>
            From your first test drive to your next service,
            <br />
            we make car ownership feel a little easier.
          </p>
        </div>
        <div className="value-grid">
          <Link to="/cars">
            <span className="feature-icon">
              <CarFront />
            </span>
            <h3>
              Find your kind of car <ArrowUpRight />
            </h3>
            <p>Explore cars that fit your life, your plans, and your budget. No sign-up needed.</p>
            <span className="text-link">
              Meet your next car <ArrowRight size={16} />
            </span>
          </Link>
          <Link to="/services">
            <span className="feature-icon">
              <Wrench />
            </span>
            <h3>
              A little care. A long way. <ArrowUpRight />
            </h3>
            <p>Expert attention for the everyday essentials. Book servicing, checkups, and more.</p>
            <span className="text-link">
              Explore auto care <ArrowRight size={16} />
            </span>
          </Link>
          <Link to="/accessories">
            <span className="feature-icon">
              <Sparkles />
            </span>
            <h3>
              Make it yours <ArrowUpRight />
            </h3>
            <p>Thoughtful accessories to make every drive more comfortable, practical, and you.</p>
            <span className="text-link">
              Discover accessories <ArrowRight size={16} />
            </span>
          </Link>
        </div>
      </section>
      <section className="container garage-banner">
        <div>
          <div className="eyebrow">YOUR CAR. YOUR SPACE.</div>
          <h2>
            Life with your car,
            <br />
            beautifully in one place.
          </h2>
          <p>
            Keep your vehicle details, service reminders, and
            <br />
            bookings together in your personal garage.
          </p>
          <Link to="/dashboard" className="button dark">
            Discover my garage <ArrowUpRight size={18} />
          </Link>
        </div>
        <div className="garage-preview">
          <div className="preview-top">
            <CarFront size={20} />
            <span>MY GARAGE</span>
            <span className="pill green">All set for the road</span>
          </div>
          <h3>A happier car starts here.</h3>
          <div className="preview-service">
            <span className="feature-icon">
              <CalendarDays />
            </span>
            <div>
              <strong>Stay one step ahead</strong>
              <p>Your next service, right on time.</p>
            </div>
            <CheckCircle2 className="green-text" />
          </div>
          <div className="preview-stats">
            <div>
              <span>YOUR VEHICLE</span>
              <strong>Every detail, together</strong>
            </div>
            <div>
              <span>YOUR NEXT STEP</span>
              <strong>
                Care made simple <ArrowUpRight size={15} />
              </strong>
            </div>
          </div>
        </div>
      </section>
      <section className="container final-cta">
        <div>
          <h2>Not sure where to start?</h2>
          <p>Tell us what matters to you. We’ll help you find your way.</p>
        </div>
        <Link to="/contact" className="button outline">
          Let’s talk cars <ArrowUpRight size={18} />
        </Link>
      </section>
    </>
  );
}
export function Inventory({ savedOnly = false }: { savedOnly?: boolean }) {
  const { cars, saved, loading, dataError } = useApp();
  const [params, setParams] = useSearchParams();
  const f: Filters = { ...emptyFilters, ...Object.fromEntries(params) };
  const [showFilters, setShowFilters] = useState(false);
  const filtered = filterCars(savedOnly ? cars.filter((c) => saved.includes(c.id)) : cars, f);
  function update(key: keyof Filters, value: string) {
    const p = new URLSearchParams(params);
    value ? p.set(key, value) : p.delete(key);
    setParams(p, { replace: true });
  }
  return (
    <>
      <section className="page-intro container">
        <div className="breadcrumb">
          <Link to="/">Home</Link> / {savedOnly ? 'Saved cars' : 'Explore cars'}
        </div>
        <div className="eyebrow">FIND THE ONE THAT FEELS RIGHT</div>
        <h1>
          {savedOnly ? 'Your shortlist.' : 'Your next car is'}{' '}
          <em>{savedOnly ? 'Your possibilities.' : 'waiting.'}</em>
        </h1>
        <p>
          {savedOnly
            ? 'Keep your favourites close, and take another look when you’re ready.'
            : 'From city commutes to open-road adventures. Let’s find your perfect fit.'}
        </p>
      </section>
      <section className="container listing-section">
        <div className="listing-toolbar">
          <label className="search-input">
            <Search size={18} />
            <input
              aria-label="Search cars"
              placeholder="Search make, model or year…"
              value={f.query}
              onChange={(e) => update('query', e.target.value)}
            />
          </label>
          <button
            className="button outline filter-toggle"
            onClick={() => setShowFilters(!showFilters)}
          >
            <SlidersHorizontal size={16} />
            Filters
          </button>
          <label className="sort-select">
            Sort by{' '}
            <select
              value={f.sort}
              onChange={(e) => update('sort', e.target.value)}
              aria-label="Sort cars"
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: low to high</option>
              <option value="price-high">Price: high to low</option>
              <option value="newest">Newest year</option>
            </select>
          </label>
        </div>
        <div className="listing-layout">
          <aside className={`filters ${showFilters ? 'show' : ''}`}>
            <div className="filters-title">
              <strong>
                <SlidersHorizontal size={17} />
                Refine your search
              </strong>
              <button onClick={() => setParams({})} className="text-link">
                <RotateCcw size={13} />
                Reset
              </button>
            </div>
            {(
              [
                {
                  key: 'brand',
                  label: 'Make / brand',
                  values: [...new Set(cars.map((c) => c.brand))],
                },
                { key: 'body', label: 'Body type', values: [...new Set(cars.map((c) => c.body))] },
                {
                  key: 'budget',
                  label: 'Maximum budget',
                  values: ['25000', '30000', '40000', '50000', '75000'],
                },
                {
                  key: 'year',
                  label: 'Year from',
                  values: ['2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'],
                },
                { key: 'engine', label: 'Engine', values: [...new Set(cars.map((c) => c.engine))] },
              ] as const
            ).map((field) => (
              <label key={field.key}>
                {field.label}
                <select value={f[field.key]} onChange={(e) => update(field.key, e.target.value)}>
                  <option value="">
                    Any{' '}
                    {field.key === 'budget'
                      ? 'budget'
                      : field.key === 'body'
                        ? 'body type'
                        : field.key}
                  </option>
                  {field.values.map((v) => (
                    <option value={v} key={v}>
                      {field.key === 'budget' ? money(Number(v)) : v}
                    </option>
                  ))}
                </select>
              </label>
            ))}
            <div className="filter-help">
              <Sparkles size={22} />
              <h4>A little guidance?</h4>
              <p>Our car concierge can help you narrow it down.</p>
              <button
                className="text-link"
                onClick={() => window.dispatchEvent(new Event('open-chat'))}
              >
                Let’s find your match <ArrowRight size={15} />
              </button>
            </div>
          </aside>
          <div className="listing-results">
            <div className="result-count">
              {loading
                ? 'Loading inventory…'
                : `${filtered.length} ${filtered.length === 1 ? 'car' : 'cars'} to explore`}
              <span>{savedOnly ? 'Saved on this device' : 'No sign-up. Just possibilities.'}</span>
            </div>
            {dataError && (
              <div role="status" className="notice">
                {dataError}
              </div>
            )}
            {cars.some((c) => c.sample) && (
              <div className="notice compact">
                Sample showroom · Photos, specifications, and prices are illustrative.
              </div>
            )}
            <div className="car-grid listing-cars">
              {filtered.map((car) => (
                <CarCard car={car} key={car.id} />
              ))}
            </div>
            {!filtered.length && !loading && (
              <div className="empty-state">
                <CarFront size={38} />
                <h3>
                  {savedOnly ? 'Your next favourite belongs here.' : 'No cars match just yet.'}
                </h3>
                <p>
                  {savedOnly
                    ? 'Tap the heart on any listing to add it to your shortlist.'
                    : 'Try widening your budget or changing a filter.'}
                </p>
                <Link to="/cars" className="button dark" onClick={() => setParams({})}>
                  Explore all cars <ArrowRight size={17} />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
export function CarDetails() {
  const { id } = useParams();
  const { cars, saved, toggleSaved, loading } = useApp();
  const car = cars.find((c) => c.id === id || c.slug === id);
  const [photo, setPhoto] = useState(0);
  useEffect(() => setPhoto(0), [id]);
  if (loading) return <div className="empty-state">Loading vehicle…</div>;
  if (!car) return <NotFound />;
  return (
    <section className="container detail-page">
      <div className="breadcrumb">
        <Link to="/cars">Explore cars</Link> / {car.brand} {car.model}
      </div>
      <div className="detail-header">
        <div>
          <div className="eyebrow">
            {car.year} · {car.body} · {car.status === 'available' ? 'AVAILABLE TO EXPLORE' : 'SOLD'}
          </div>
          <h1>
            {car.brand} <em>{car.model}</em>
          </h1>
        </div>
        <button className="button outline" onClick={() => toggleSaved(car.id)}>
          <Heart size={17} fill={saved.includes(car.id) ? 'currentColor' : 'none'} />
          {saved.includes(car.id) ? 'Saved to shortlist' : 'Save this car'}
        </button>
      </div>
      {car.sample && (
        <div className="notice">
          Sample listing: pricing and specifications are illustrative. Stock photography does not
          depict the actual vehicle. The video tour was supplied for this model.
        </div>
      )}
      {car.photo_note && <div className="notice">{car.photo_note}</div>}
      {car.mileage_note && <div className="notice">{car.mileage_note}</div>}
      <div className="detail-layout">
        <div>
          <div className="gallery-main">
            <img
              src={car.images[photo] || '/images/inventory/bmw-x1-2019/78039696_Image_1.jpg'}
              alt={`${car.brand} ${car.model} ${car.sample ? 'illustrative photo' : 'view'} ${photo + 1}`}
            />
            {car.images.length > 1 && (
              <>
                <button
                  className="gallery-prev icon-button"
                  aria-label="Previous photo"
                  onClick={() => setPhoto((photo - 1 + car.images.length) % car.images.length)}
                >
                  <ChevronLeft />
                </button>
                <button
                  className="gallery-next icon-button"
                  aria-label="Next photo"
                  onClick={() => setPhoto((photo + 1) % car.images.length)}
                >
                  <ChevronRight />
                </button>
              </>
            )}
            {car.images[photo]?.includes('reference') && (
              <span className="photo-reference">Model reference image</span>
            )}
            <span className="photo-count">
              {photo + 1} / {car.images.length} photos
            </span>
          </div>
          <div className="gallery-thumbs">
            {car.images.map((img, i) => (
              <button
                className={i === photo ? 'selected' : ''}
                onClick={() => setPhoto(i)}
                key={`${img}-${i}`}
                aria-label={`View photo ${i + 1}`}
              >
                <img src={img} alt={`Vehicle view ${i + 1}`} />
              </button>
            ))}
            {car.video_id && (
              <a href="#video" className="tour-shortcut">
                <Play size={23} />
                <span>Watch tour</span>
              </a>
            )}
          </div>
          <div className="detail-block">
            <h2>The details that matter.</h2>
            <div className="detail-specs">
              {[
                [
                  Gauge,
                  'Mileage',
                  car.mileage_display ||
                    (car.mileage === null
                      ? 'Awaiting verification'
                      : `${car.mileage.toLocaleString()} km`),
                ],
                [Fuel, 'Fuel type', car.fuel],
                [Settings2, 'Transmission', car.transmission],
                [CarFront, 'Engine', car.engine],
                [Users, 'Seats', car.seats],
                [CalendarDays, 'Model year', car.year],
              ].map(([Icon, label, value]) => {
                const I = Icon as typeof Gauge;
                return (
                  <div key={String(label)}>
                    <I size={20} />
                    <span>
                      {String(label)}
                      <strong>{String(value)}</strong>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="detail-block">
            <h2>Meet your next possibility.</h2>
            <p>{car.description}</p>
            <h3>Comfort, confidence, and a little extra.</h3>
            <div className="feature-list">
              {car.features.map((f) => (
                <span key={f}>
                  <Check size={17} />
                  {f}
                </span>
              ))}
            </div>
          </div>
          {car.video_id ? (
            <div id="video" className="detail-block">
              <div className="eyebrow">TAKE A CLOSER LOOK</div>
              <h2>A tour, from wherever you are.</h2>
              <iframe
                className="youtube"
                src={`https://www.youtube-nocookie.com/embed/${car.video_id}`}
                title={`${car.year} ${car.brand} ${car.model} video tour`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
              />
            </div>
          ) : (
            <div className="detail-block">
              <h3>See it for yourself.</h3>
              <p>
                A video tour hasn’t been added for this vehicle. Book a visit for a closer look.
              </p>
            </div>
          )}
        </div>
        <aside className="detail-booking">
          <span>
            {car.price_is_estimate
              ? 'ESTIMATED ASKING PRICE'
              : car.sample
                ? 'ILLUSTRATIVE ASKING PRICE'
                : 'ASKING PRICE'}
          </span>
          <h2>{money(car.price)}</h2>
          {car.price_note && <p className="small-print">{car.price_note}</p>}
          {car.price_source?.startsWith('https://') && (
            <a
              className="text-link price-source"
              href={car.price_source}
              target="_blank"
              rel="noreferrer"
            >
              Market reference <ArrowUpRight size={13} />
            </a>
          )}
          <p>Let’s make your next move a confident one.</p>
          <Link className="button orange" to={`/book?car=${car.id}&type=test-drive`}>
            Book a viewing & test drive <ArrowUpRight size={18} />
          </Link>
          <Link className="button outline" to={`/book?car=${car.id}&type=inspection`}>
            Request a vehicle inspection <ShieldCheck size={18} />
          </Link>
          <Link className="text-button" to="/contact">
            Talk to the dealer <ArrowRight size={16} />
          </Link>
          <div className="booking-reasons">
            <span>
              <CheckCircle2 size={16} />
              Explore with no pressure
            </span>
            <span>
              <CheckCircle2 size={16} />
              Ask all your questions
            </span>
            <span>
              <CheckCircle2 size={16} />
              Confirm the details in person
            </span>
          </div>
          <p className="small-print">
            Availability, price, condition, and final specifications must be confirmed with the
            dealer before purchase.
          </p>
        </aside>
      </div>
    </section>
  );
}
export function Services() {
  return (
    <>
      <section className="page-intro container">
        <div className="eyebrow">CARE THAT GOES THE EXTRA MILE</div>
        <h1>
          Good care.
          <br />
          <em>More miles ahead.</em>
        </h1>
        <p>From a first look to a fresh start. Find the right service for your next step.</p>
      </section>
      <section className="container services-grid">
        {services.map((s, i) => (
          <article className="service-card" key={s.id}>
            <span className="feature-icon">
              {i === 0 ? (
                <CarFront />
              ) : i === 1 ? (
                <ShieldCheck />
              ) : i === 2 ? (
                <Wrench />
              ) : (
                <Sparkles />
              )}
            </span>
            <span className="service-number">0{i + 1}</span>
            <h2>{s.title}</h2>
            <p>{s.description}</p>
            <span className="service-price">{s.price}</span>
            <Link to={`/book?type=${s.id}`} className="button outline">
              {i === 0 ? 'Book a visit' : 'Request service'}
              <ArrowUpRight size={18} />
            </Link>
          </article>
        ))}
      </section>
      <section className="container garage-banner">
        <div>
          <div className="eyebrow">A LITTLE REMINDER GOES A LONG WAY</div>
          <h2>
            Your car deserves
            <br />a little looking after.
          </h2>
          <p>
            Add your vehicle to My Garage for service reminders
            <br />
            based on time and the mileage you record.
          </p>
          <Link to="/dashboard" className="button dark">
            Go to my garage <ArrowUpRight size={18} />
          </Link>
        </div>
        <img
          className="service-art"
          src="/images/service.png"
          alt="Professional auto care illustration"
        />
      </section>
    </>
  );
}
const accessories = [
  {
    name: 'All-weather floor mats',
    category: 'Interior',
    price: 89,
    icon: CarFront,
    description: 'Everyday protection, whatever the weather.',
  },
  {
    name: 'Dash camera',
    category: 'Electronics',
    price: 149,
    icon: ShieldCheck,
    description: 'A little extra peace of mind on every drive.',
  },
  {
    name: 'Car care essentials',
    category: 'Care',
    price: 49,
    icon: Sparkles,
    description: 'The essentials for that freshly detailed feeling.',
  },
  {
    name: 'Wireless phone charger',
    category: 'Electronics',
    price: 59,
    icon: Settings2,
    description: 'Less cable. More connection.',
  },
  {
    name: 'Boot organiser',
    category: 'Interior',
    price: 39,
    icon: CarFront,
    description: 'A place for everything you take along.',
  },
  {
    name: 'Emergency road kit',
    category: 'Safety',
    price: 79,
    icon: Wrench,
    description: 'Be prepared for the unexpected.',
  },
];
export function Accessories() {
  const [category, setCategory] = useState('All');
  return (
    <>
      <section className="container page-intro">
        <div className="eyebrow">THE LITTLE THINGS MAKE THE DRIVE</div>
        <h1>
          Your car.<em> Your finishing touches.</em>
        </h1>
        <p>Comfort, practicality, and a little personality. Make every journey your own.</p>
      </section>
      <section className="container accessories-section">
        <div className="inventory-tabs">
          {['All', 'Interior', 'Electronics', 'Care', 'Safety'].map((c) => (
            <button
              key={c}
              className={category === c ? 'active' : ''}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="notice">
          Sample accessory catalogue and prices. Enquire to confirm stock, vehicle compatibility,
          and final pricing.
        </div>
        <div className="accessory-grid">
          {accessories
            .filter((a) => category === 'All' || a.category === category)
            .map((a) => (
              <article className="accessory-card" key={a.name}>
                <div className={`accessory-art art-${a.category.toLowerCase()}`}>
                  <a.icon size={80} strokeWidth={1} />
                  <span>{a.category}</span>
                </div>
                <div>
                  <span className="eyebrow">{a.category}</span>
                  <h3>{a.name}</h3>
                  <p>{a.description}</p>
                  <div className="accessory-bottom">
                    <strong>{money(a.price)}</strong>
                    <Link
                      to={`/book?type=accessory&item=${encodeURIComponent(a.name)}`}
                      className="text-link"
                    >
                      Enquire <ArrowUpRight size={18} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
        </div>
      </section>
    </>
  );
}
export function About() {
  return (
    <>
      <section className="container page-intro">
        <div className="eyebrow">HELLO, WE’RE {dealer.name.toUpperCase()}</div>
        <h1>
          Built around cars.
          <br />
          <em>Driven by people.</em>
        </h1>
        <p>We believe finding your next car should feel like the start of something good.</p>
      </section>
      <section className="container about-layout">
        <img
          src="/images/inventory/bmw-x1-2019/78039696_Image_1.jpg"
          alt="A car built for the road ahead"
        />
        <div>
          <h2>
            A better journey,
            <br />
            from the very beginning.
          </h2>
          <p>
            Explore at your own pace. Get the information you need. Come for a viewing, take a test
            drive, and talk things through with our team.
          </p>
          <p>
            And when you’ve found your car, we’re still here — with accessories, service bookings,
            and a personal garage that keeps the important details together.
          </p>
          <Link to="/contact" className="button orange">
            Meet your next step <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <section className="container final-cta">
        <h2>Let’s find your way forward.</h2>
        <Link to="/cars" className="button dark">
          Explore cars <ArrowRight size={18} />
        </Link>
      </section>
    </>
  );
}
export function Contact() {
  return (
    <section className="container page-intro contact-page">
      <div className="eyebrow">GOOD CONVERSATIONS START GOOD JOURNEYS</div>
      <h1>
        Let’s talk <em>cars.</em>
      </h1>
      <p>Questions about a vehicle, a visit, or looking after your car? We’re here to help.</p>
      <div className="contact-grid">
        <article>
          <Mail />
          <h3>Send a message</h3>
          {dealer.email ? (
            <a href={`mailto:${dealer.email}`}>{dealer.email}</a>
          ) : (
            <p>
              The dealer’s email hasn’t been added yet. Use the enquiry form below once booking is
              connected.
            </p>
          )}
        </article>
        <article>
          <Phone />
          <h3>Speak to the team</h3>
          {dealer.phone ? (
            <a href={`tel:${dealer.phone.replace(/[^+\d]/g, '')}`}>{dealer.phone}</a>
          ) : (
            <p>Phone contact will appear here when the dealer adds their public number.</p>
          )}
        </article>
        <article>
          <MapPin />
          <h3>Come say hello</h3>
          <p>{dealer.address}</p>
        </article>
      </div>
      <Link to="/book?type=enquiry" className="button orange">
        Send an enquiry <ArrowUpRight size={18} />
      </Link>
    </section>
  );
}
export function Legal({ privacy = false }: { privacy?: boolean }) {
  return (
    <section className="container prose page-intro">
      <div className="eyebrow">THE DETAILS</div>
      <h1>
        {privacy ? 'Your privacy' : 'Terms of use'}
        <em> matters.</em>
      </h1>
      {privacy ? (
        <>
          <h2>Information you choose to share</h2>
          <p>
            Account registration uses your email and password through Supabase Authentication.
            Enquiries and bookings store the name, contact information, appointment preferences, and
            message you submit. Garage records store your vehicle claim, manually entered mileage,
            and service requests.
          </p>
          <h2>Storage and access</h2>
          <p>
            Saved favourites stay in this browser’s local storage. Connected account data is stored
            in the dealership’s Supabase project. Your records are accessible to your account and
            authorised dealership administrators. This site does not connect to your vehicle or
            collect live telemetry.
          </p>
          <h2>Chat and third-party content</h2>
          <p>
            If AI concierge mode is enabled, chat messages are sent to the configured AI provider
            through a server function. Do not share passwords, payment details, or sensitive
            personal information in chat. YouTube tours load third-party embedded content when you
            visit a tour page.
          </p>
          <h2>Your choices</h2>
          <p>
            Contact the dealer to request access, correction, or deletion of account and booking
            information. Clear this browser’s site data to remove locally saved favourites. The
            dealer must supply their contact details and final retention policy before public
            launch.
          </p>
        </>
      ) : (
        <>
          <h2>Vehicle information</h2>
          <p>
            Sample inventory, photos, prices, specifications, and accessory information are
            illustrative. Confirm availability, condition, ownership documents, final pricing, and
            compatibility with the dealer before purchase. Submitting an enquiry does not reserve or
            purchase a vehicle.
          </p>
          <h2>Appointments and services</h2>
          <p>
            Requested appointment times require dealer confirmation. Service reminders are estimates
            based on dates and mileage entered by you or the dealer, and do not replace the
            manufacturer’s maintenance schedule or a professional inspection.
          </p>
          <h2>Accounts and ownership</h2>
          <p>
            Vehicle ownership claims require dealer verification. Keep your account credentials
            secure. The concierge offers shopping guidance; it does not provide a vehicle
            inspection, finance approval, or binding dealer commitments.
          </p>
        </>
      )}
    </section>
  );
}
export function NotFound() {
  return (
    <section className="container empty-state">
      <CarFront size={42} />
      <h1>A little off the beaten path.</h1>
      <p>This page or vehicle couldn’t be found.</p>
      <Link to="/cars" className="button orange">
        Back to the showroom <ArrowRight size={18} />
      </Link>
    </section>
  );
}
