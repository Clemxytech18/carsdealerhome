import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CarFront,
  CheckCircle2,
  Clock,
  LogOut,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import { supabase, configurationMessage } from './lib/supabase';
import { useApp } from './lib/context';
import { dealer, services, serviceState } from './lib/data';
export function Auth() {
  const { user, toast } = useApp();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset' | 'password'>(
    location.hash.includes('type=recovery') ? 'password' : 'signin',
  );
  const [busy, setBusy] = useState(false),
    [error, setError] = useState('');
  const navigate = useNavigate();
  useEffect(() => {
    if (user && mode !== 'password') navigate('/dashboard', { replace: true });
  }, [user, mode, navigate]);
  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setMode('password');
    });
    return () => data.subscription.unsubscribe();
  }, []);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    if (!supabase) {
      setError(configurationMessage);
      return;
    }
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const email = String(f.get('email')),
        password = String(f.get('password'));
      const { error } =
        mode === 'password'
          ? await supabase.auth.updateUser({ password })
          : mode === 'reset'
            ? await supabase.auth.resetPasswordForEmail(email, {
                redirectTo: location.origin + '/auth',
              })
            : mode === 'signup'
              ? await supabase.auth.signUp({
                  email,
                  password,
                  options: {
                    emailRedirectTo: location.origin + '/dashboard',
                    data: { full_name: String(f.get('name')) },
                  },
                })
              : await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      if (mode === 'signup') toast('Account submitted. Check your email to confirm your address.');
      if (mode === 'reset') toast('If an account exists, a password reset email is on its way.');
      if (mode === 'password') {
        toast('Password updated.');
        navigate('/dashboard');
      }
    } catch (err) {
      setError(
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Unable to connect. Please try again.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="container auth-layout">
      <div className="auth-story">
        <span className="eyebrow">WELCOME TO YOUR NEXT CHAPTER</span>
        <h1>
          More possibilities.
          <br />
          <em>One personal space.</em>
        </h1>
        <p>
          Your car’s details, service reminders, and upcoming visits — all together in My Garage.
        </p>
        <img src="/images/car-2.jpg" alt="A new driving chapter" />
        <span>
          <ShieldCheck size={17} />
          Your ownership is verified by the dealer.
        </span>
      </div>
      <div className="form-card">
        <div className="eyebrow">MY GARAGE</div>
        <h2>
          {mode === 'signup'
            ? 'Make yourself at home.'
            : mode === 'reset'
              ? 'Let’s get you back in.'
              : mode === 'password'
                ? 'A fresh start.'
                : 'Welcome back.'}
        </h2>
        <p>
          {mode === 'signup'
            ? 'Create an account to manage life with your car.'
            : mode === 'reset'
              ? 'We’ll email you a link to reset your password.'
              : mode === 'password'
                ? 'Choose a new password for your account.'
                : 'Sign in and pick up where you left off.'}
        </p>
        <form onSubmit={submit}>
          {mode === 'signup' && (
            <label>
              Full name
              <input
                name="name"
                autoComplete="name"
                required
                maxLength={100}
                placeholder="Your name"
              />
            </label>
          )}
          {mode !== 'password' && (
            <label>
              Email address
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
              />
            </label>
          )}
          {mode !== 'reset' && (
            <label>
              Password
              <input
                name="password"
                type="password"
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                minLength={8}
                required
                placeholder="At least 8 characters"
                maxLength={128}
              />
            </label>
          )}
          {error && (
            <div role="alert" className="form-error">
              {error}
            </div>
          )}
          <button className="button orange full" disabled={busy}>
            {busy
              ? 'Please wait…'
              : mode === 'signup'
                ? 'Create my account'
                : mode === 'reset'
                  ? 'Send reset link'
                  : mode === 'password'
                    ? 'Update password'
                    : 'Sign in'}
            <ArrowUpRight size={18} />
          </button>
        </form>
        <div className="auth-switch">
          {mode === 'signin' ? (
            <>
              New here?{' '}
              <button
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
              >
                Create an account
              </button>
              <button
                className="reset-button"
                onClick={() => {
                  setMode('reset');
                  setError('');
                }}
              >
                Forgot your password?
              </button>
            </>
          ) : (
            <button
              onClick={() => {
                setMode('signin');
                setError('');
              }}
            >
              Back to sign in
            </button>
          )}
        </div>
        <p className="small-print">
          By continuing, you agree to our <Link to="/terms">terms</Link> and{' '}
          <Link to="/privacy">privacy policy</Link>.
        </p>
      </div>
    </section>
  );
}
export function Booking() {
  const [params] = useSearchParams();
  const { cars, user, toast } = useApp();
  const [type, setType] = useState(params.get('type') || 'test-drive'),
    [car, setCar] = useState(params.get('car') || '');
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(''),
    [done, setDone] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) {
      setError(configurationMessage);
      return;
    }
    setBusy(true);
    setError('');
    const f = new FormData(e.currentTarget);
    const sample = cars.find((c) => c.id === car)?.sample;
    try {
      const { error } = await supabase
        .from('bookings')
        .insert({
          user_id: user?.id || null,
          car_id: car && !sample ? car : null,
          kind: type,
          name: f.get('name'),
          email: f.get('email'),
          phone: f.get('phone'),
          preferred_date: f.get('date'),
          preferred_time: f.get('time'),
          message: [
            params.get('item') ? `Accessory: ${params.get('item')}` : '',
            sample ? `Sample vehicle interest: ${car}` : '',
            f.get('message'),
          ]
            .filter(Boolean)
            .join('\n'),
        });
      if (error) throw error;
      setDone(true);
      toast('Your request has been sent to the dealer.');
    } catch (err) {
      setError(
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'We couldn’t send your request. Please try again or contact the dealer directly.',
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="container booking-layout">
      <div>
        <div className="breadcrumb">
          <Link to="/">Home</Link> / Book a visit
        </div>
        <div className="eyebrow">YOUR NEXT STEP STARTS HERE</div>
        <h1>
          Let’s make
          <br />
          <em>it happen.</em>
        </h1>
        <p>
          Take a closer look, get behind the wheel,
          <br />
          or give your car a little expert attention.
        </p>
        <div className="booking-step">
          <span>01</span>
          <div>
            <strong>Tell us what you have in mind</strong>
            <p>Choose a service and a time that suits you.</p>
          </div>
        </div>
        <div className="booking-step">
          <span>02</span>
          <div>
            <strong>We’ll get in touch</strong>
            <p>The team will confirm details and availability.</p>
          </div>
        </div>
        <div className="booking-step">
          <span>03</span>
          <div>
            <strong>Leave the rest to us</strong>
            <p>A personal welcome. A confident next step.</p>
          </div>
        </div>
        <div className="booking-contact">
          <strong>Prefer a conversation?</strong>
          <a href={`mailto:${dealer.email}`}>{dealer.email}</a>
          <a href={`tel:${dealer.phone.replace(/[^+\d]/g, '')}`}>{dealer.phone}</a>
        </div>
      </div>
      <div className="form-card">
        {done ? (
          <div className="success-state">
            <CheckCircle2 size={48} />
            <h2>You’re one step closer.</h2>
            <p>
              Your request has been received. The dealer will contact you to confirm your
              appointment. Your selected time is a preference, not a confirmed booking.
            </p>
            <Link to="/cars" className="button dark">
              Back to exploring <ArrowRight size={17} />
            </Link>
          </div>
        ) : (
          <>
            <h2>A little about your plans.</h2>
            <p>We’ll take it from here.</p>
            <form onSubmit={submit}>
              <label>
                I’d like to
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  {services.map((s) => (
                    <option value={s.id} key={s.id}>
                      {s.title}
                    </option>
                  ))}
                  <option value="accessory">Ask about an accessory</option>
                  <option value="enquiry">Make a general enquiry</option>
                </select>
              </label>
              <label>
                Vehicle (optional)
                <select value={car} onChange={(e) => setCar(e.target.value)}>
                  <option value="">Select a vehicle</option>
                  {cars.map((c) => (
                    <option value={c.id} key={c.id}>
                      {c.year} {c.brand} {c.model}
                    </option>
                  ))}
                </select>
              </label>
              <div className="form-row">
                <label>
                  Your name
                  <input name="name" autoComplete="name" required maxLength={100} />
                </label>
                <label>
                  Phone number
                  <input name="phone" type="tel" autoComplete="tel" maxLength={40} />
                </label>
              </div>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  defaultValue={user?.email}
                />
              </label>
              <div className="form-row">
                <label>
                  Preferred date
                  <input
                    name="date"
                    type="date"
                    min={new Date().toLocaleDateString('en-CA')}
                    required
                  />
                </label>
                <label>
                  Preferred time
                  <select name="time" required>
                    <option value="">Select time</option>
                    <option>Morning (9am–12pm)</option>
                    <option>Afternoon (12pm–5pm)</option>
                  </select>
                </label>
              </div>
              <p className="small-print">
                Appointment times are in Wyoming local time (America/Denver).
              </p>
              <label>
                Anything we should know?
                <textarea
                  name="message"
                  rows={3}
                  maxLength={2000}
                  defaultValue={
                    params.get('item') ? `I'm interested in ${params.get('item')}.` : ''
                  }
                  placeholder="Questions, preferences, or a little more about your car…"
                />
              </label>
              <label className="checkbox-label">
                <input type="checkbox" required />I agree to be contacted about this request and
                have read the <Link to="/privacy">privacy policy</Link>.
              </label>
              {error && (
                <div className="form-error" role="alert">
                  {error}
                </div>
              )}
              <button className="button orange full" disabled={busy}>
                {busy ? 'Sending…' : 'Send my request'}
                <ArrowUpRight size={18} />
              </button>
              <p className="small-print">Requests are subject to dealer confirmation.</p>
            </form>
          </>
        )}
      </div>
    </section>
  );
}
type GarageVehicle = {
  id: string;
  car_id: string;
  current_mileage: number;
  last_service_mileage: number;
  next_service_date: string | null;
  last_service_date: string | null;
  cars: { brand: string; model: string; year: number; images: string[] };
};
type BookingRecord = {
  id: string;
  kind: string;
  preferred_date: string;
  status: string;
  message: string;
  created_at: string;
};
type ServiceRecord = {
  id: string;
  vehicle_id: string;
  serviced_at: string;
  mileage: number;
  notes: string;
};
type Claim = { id: string; status: string; car_id: string; created_at: string };
export function Dashboard() {
  const { user, authLoading, admin, cars, toast } = useApp();
  const [vehicles, setVehicles] = useState<GarageVehicle[]>([]),
    [bookings, setBookings] = useState<BookingRecord[]>([]),
    [claims, setClaims] = useState<Claim[]>([]),
    [history, setHistory] = useState<ServiceRecord[]>([]),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false),
    [tab, setTab] = useState('garage');
  const navigate = useNavigate();
  async function load() {
    if (!supabase || !user) return;
    setBusy(true);
    const results = await Promise.all([
      supabase
        .from('customer_vehicles')
        .select('*,cars(brand,model,year,images)')
        .eq('user_id', user.id),
      supabase
        .from('bookings')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false }),
      supabase.from('ownership_claims').select('*').eq('user_id', user.id),
      supabase.from('service_history').select('*').order('serviced_at', { ascending: false }),
    ]);
    const err = results.find((r) => r.error)?.error;
    if (err) setError(err.message);
    else {
      setError('');
      setVehicles((results[0].data || []) as unknown as GarageVehicle[]);
      setBookings((results[1].data || []) as BookingRecord[]);
      setClaims((results[2].data || []) as Claim[]);
      setHistory((results[3].data || []) as ServiceRecord[]);
    }
    setBusy(false);
  }
  useEffect(() => {
    load();
  }, [user]);
  async function claim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase || !user) return;
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const { error } = await supabase
      .from('ownership_claims')
      .insert({ user_id: user.id, car_id: f.get('car'), purchase_reference: f.get('reference') });
    if (error) setError(error.message);
    else {
      toast('Ownership request sent. The dealer will verify your purchase.');
      await load();
    }
    setBusy(false);
  }
  async function mileage(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    if (!supabase) return;
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.rpc('record_mileage', {
      vehicle_id: id,
      new_mileage: Number(f.get('mileage')),
    });
    if (error) setError(error.message);
    else {
      toast('Mileage updated.');
      load();
    }
  }
  if (authLoading) return <div className="empty-state">Loading your garage…</div>;
  if (!user)
    return (
      <section className="container empty-state">
        <CarFront size={44} />
        <div className="eyebrow">YOUR CAR. YOUR SPACE.</div>
        <h1>
          Welcome to <em>My Garage.</em>
        </h1>
        <p>Sign in to view your car, track service reminders, and manage your visits.</p>
        <Link to="/auth" className="button orange">
          Sign in or create an account <ArrowUpRight size={18} />
        </Link>
      </section>
    );
  return (
    <section className="container dashboard">
      <div className="dashboard-heading">
        <div>
          <div className="eyebrow">A LITTLE HOME FOR YOUR CAR</div>
          <h1>
            Hello, <em>{user.user_metadata.full_name?.split(' ')[0] || 'driver'}.</em>
          </h1>
          <p>Here’s to more good miles ahead.</p>
        </div>
        <div className="dashboard-actions">
          {admin && (
            <Link to="/admin" className="button orange">
              <ShieldCheck size={17} />
              Dealer admin
            </Link>
          )}
          <button
            className="button outline"
            onClick={async () => {
              await supabase?.auth.signOut();
              navigate('/');
            }}
          >
            <LogOut size={17} />
            Sign out
          </button>
        </div>
      </div>
      <div className="dashboard-stats">
        <div>
          <CarFront />
          <strong>{vehicles.length}</strong>
          <span>Verified vehicles</span>
        </div>
        <div>
          <CalendarDays />
          <strong>
            {bookings.filter((b) => b.status === 'pending' || b.status === 'confirmed').length}
          </strong>
          <span>Upcoming requests</span>
        </div>
        <div>
          <Wrench />
          <strong>
            {
              vehicles.filter(
                (v) =>
                  serviceState(v.next_service_date, v.current_mileage, v.last_service_mileage).due,
              ).length
            }
          </strong>
          <span>Service reminders</span>
        </div>
      </div>
      <div className="inventory-tabs">
        <button className={tab === 'garage' ? 'active' : ''} onClick={() => setTab('garage')}>
          My vehicles
        </button>
        <button className={tab === 'bookings' ? 'active' : ''} onClick={() => setTab('bookings')}>
          My appointments
        </button>
        <button className={tab === 'history' ? 'active' : ''} onClick={() => setTab('history')}>
          Service history
        </button>
        <button className={tab === 'claim' ? 'active' : ''} onClick={() => setTab('claim')}>
          Add my purchased car
        </button>
      </div>
      {error && (
        <div className="form-error" role="alert">
          Couldn’t load or save your data: {error}
        </div>
      )}
      {busy && <p role="status">Updating your garage…</p>}
      {tab === 'garage' && (
        <>
          {!vehicles.length ? (
            <div className="empty-state">
              <CarFront size={38} />
              <h2>Your car’s story starts here.</h2>
              <p>Purchased a car from us? Submit an ownership request to add it to your garage.</p>
              <button className="button dark" onClick={() => setTab('claim')}>
                Add my purchased car <ArrowRight size={17} />
              </button>
            </div>
          ) : (
            vehicles.map((v) => (
              <article className="garage-vehicle" key={v.id}>
                <img
                  src={v.cars.images[0] || '/images/hero.jpg'}
                  alt={`${v.cars.brand} ${v.cars.model}`}
                />
                <div>
                  <span className="pill green">
                    <ShieldCheck size={13} />
                    Verified ownership
                  </span>
                  <h2>
                    {v.cars.year} {v.cars.brand} {v.cars.model}
                  </h2>
                  <span
                    className={`pill ${serviceState(v.next_service_date, v.current_mileage, v.last_service_mileage).due ? 'amber' : 'green'}`}
                  >
                    {
                      serviceState(v.next_service_date, v.current_mileage, v.last_service_mileage)
                        .label
                    }
                  </span>
                  <p>
                    Next service: {v.next_service_date || 'Not scheduled'} · Last service:{' '}
                    {v.last_service_date || 'Not recorded'}
                  </p>
                  <form className="mileage-form" onSubmit={(e) => mileage(e, v.id)}>
                    <label>
                      Odometer (km)
                      <input
                        type="number"
                        name="mileage"
                        min={v.current_mileage}
                        max={2000000}
                        defaultValue={v.current_mileage}
                        required
                      />
                    </label>
                    <button className="button outline small">Update mileage</button>
                  </form>
                  <p className="small-print">
                    Reminders use entered dates and mileage (10,000 km interval). Follow your
                    manufacturer’s schedule. No live vehicle monitoring.
                  </p>
                  <Link to={`/book?car=${v.car_id}&type=maintenance`} className="button orange">
                    Request a service <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            ))
          )}
        </>
      )}
      {tab === 'bookings' && (
        <div className="booking-list">
          {!bookings.length ? (
            <div className="empty-state">
              <CalendarDays size={36} />
              <h2>A clear road ahead.</h2>
              <p>No appointments yet. Book your next visit when you’re ready.</p>
              <Link className="button dark" to="/book">
                Book a visit <ArrowRight size={16} />
              </Link>
            </div>
          ) : (
            bookings.map((b) => (
              <article key={b.id}>
                <CalendarDays />
                <div>
                  <h3>{services.find((s) => s.id === b.kind)?.title || b.kind}</h3>
                  <p>Preferred date: {b.preferred_date}</p>
                </div>
                <span className={`pill ${b.status === 'confirmed' ? 'green' : 'amber'}`}>
                  {b.status}
                </span>
              </article>
            ))
          )}
        </div>
      )}
      {tab === 'history' && (
        <div className="admin-records">
          {!history.length ? (
            <p>
              No service records yet. Completed services recorded by the dealer will appear here.
            </p>
          ) : (
            history.map((h) => (
              <article key={h.id}>
                <h3>
                  {vehicles.find((v) => v.id === h.vehicle_id)?.cars.model || 'Vehicle service'}
                </h3>
                <p>
                  {h.serviced_at} · {h.mileage.toLocaleString()} km
                </p>
                <p className="preserve-lines">{h.notes}</p>
              </article>
            ))
          )}
        </div>
      )}
      {tab === 'claim' && (
        <div className="claim-layout">
          <div className="form-card">
            <h2>Let’s make it official.</h2>
            <p>
              Pick the car you purchased and add a purchase reference. Our dealer will verify
              ownership before it appears in your garage.
            </p>
            <form onSubmit={claim}>
              <label>
                Purchased vehicle
                <select name="car" required>
                  <option value="">Choose your car</option>
                  {cars
                    .filter((c) => !c.sample)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.year} {c.brand} {c.model}
                      </option>
                    ))}
                </select>
              </label>
              <label>
                Purchase / invoice reference
                <input
                  name="reference"
                  maxLength={120}
                  required
                  placeholder="Your invoice or purchase reference"
                />
              </label>
              {cars.every((c) => c.sample) && (
                <div className="notice">
                  Actual inventory must be added by the dealer before an ownership request can be
                  submitted.
                </div>
              )}
              <button className="button orange full" disabled={busy || cars.every((c) => c.sample)}>
                Request ownership verification <ShieldCheck size={17} />
              </button>
            </form>
          </div>
          <div>
            <h3>Your ownership requests</h3>
            {!claims.length ? (
              <p>No requests submitted yet.</p>
            ) : (
              claims.map((c) => (
                <div className="claim-row" key={c.id}>
                  <span>{cars.find((x) => x.id === c.car_id)?.model || c.car_id}</span>
                  <span className="pill amber">{c.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
