import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Plus, ShieldCheck, ArrowUpRight } from 'lucide-react';
import { useApp } from './lib/context';
import { supabase } from './lib/supabase';
import type { Car } from './lib/data';
type AdminVehicle = {
  id: string;
  current_mileage: number;
  next_service_date: string | null;
  cars: { brand: string; model: string };
  user_id: string;
};
type AdminBooking = {
  id: string;
  name: string;
  email: string;
  phone: string;
  kind: string;
  preferred_date: string;
  preferred_time: string;
  message: string;
  status: string;
};
type AdminClaim = {
  id: string;
  user_id: string;
  car_id: string;
  purchase_reference: string;
  status: string;
};
export function Admin() {
  const { admin, authLoading, cars, refresh, toast } = useApp();
  const [tab, setTab] = useState('inventory'),
    [editing, setEditing] = useState<Partial<Car> | null>(null),
    [bookings, setBookings] = useState<AdminBooking[]>([]),
    [claims, setClaims] = useState<AdminClaim[]>([]),
    [garage, setGarage] = useState<AdminVehicle[]>([]),
    [error, setError] = useState(''),
    [busy, setBusy] = useState(false);
  async function load() {
    if (!supabase || !admin) return;
    const [b, c, g] = await Promise.all([
      supabase.from('bookings').select('*').order('created_at', { ascending: false }),
      supabase.from('ownership_claims').select('*').order('created_at', { ascending: false }),
      supabase.from('customer_vehicles').select('*,cars(brand,model)'),
    ]);
    if (b.error || c.error) setError(b.error?.message || c.error?.message || 'Unable to load');
    setBookings(b.data || []);
    setClaims(c.data || []);
    setGarage((g.data || []) as unknown as AdminVehicle[]);
  }
  useEffect(() => {
    load();
  }, [admin]);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError('');
    const f = new FormData(e.currentTarget);
    const images = String(f.get('images'))
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (images.some((s) => !s.startsWith('/images/') && !/^https:\/\//.test(s))) {
      setError('Use HTTPS image URLs or local /images/ paths.');
      setBusy(false);
      return;
    }
    const files = f
      .getAll('photos')
      .filter((file): file is File => file instanceof File && file.size > 0);
    try {
      for (const file of files) {
        if (
          !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
          file.size > 10 * 1024 * 1024
        )
          throw new Error('Use JPEG, PNG, or WebP photos smaller than 10 MB.');
        const path =
          crypto.randomUUID() +
          '.' +
          (file.type === 'image/jpeg' ? 'jpg' : file.type === 'image/png' ? 'png' : 'webp');
        const { error } = await supabase.storage.from('car-images').upload(path, file);
        if (error) throw error;
        images.push(supabase.storage.from('car-images').getPublicUrl(path).data.publicUrl);
      }
    } catch (err) {
      setError(
        err && typeof err === 'object' && 'message' in err
          ? String(err.message)
          : 'Photo upload failed',
      );
      setBusy(false);
      return;
    }
    if (!images.length) {
      setError('Add at least one image URL or upload a photo.');
      setBusy(false);
      return;
    }
    const record = {
      brand: String(f.get('brand')),
      model: String(f.get('model')),
      year: Number(f.get('year')),
      price: String(f.get('price')).trim() ? Number(f.get('price')) : null,
      body: String(f.get('body')),
      engine: String(f.get('engine')),
      fuel: String(f.get('fuel')),
      transmission: String(f.get('transmission')),
      mileage: String(f.get('mileage')).trim() ? Number(f.get('mileage')) : null,
      seats: Number(f.get('seats')),
      color: String(f.get('color')),
      images,
      video_id: String(f.get('video_id')) || null,
      description: String(f.get('description')),
      features: String(f.get('features'))
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
      status: String(f.get('status')),
      price_is_estimate: f.get('price_is_estimate') === 'on',
      price_note: String(f.get('price_note') || ''),
      price_source: String(f.get('price_source') || '') || null,
      mileage_display: String(f.get('mileage_display') || '') || null,
      mileage_note: String(f.get('mileage_note') || ''),
      photo_note: String(f.get('photo_note') || ''),
    };
    const result = editing?.id
      ? await supabase.from('cars').update(record).eq('id', editing.id)
      : await supabase.from('cars').insert(record);
    if (result.error) setError(result.error.message);
    else {
      setEditing(null);
      await refresh();
      toast('Inventory saved.');
    }
    setBusy(false);
  }
  async function completeService(e: FormEvent<HTMLFormElement>, id: string) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    const f = new FormData(e.currentTarget);
    const { error } = await supabase.rpc('complete_service', {
      vehicle_id: id,
      service_date: f.get('service_date'),
      service_mileage: Number(f.get('service_mileage')),
      next_date: f.get('next_date'),
      service_notes: f.get('notes'),
    });
    if (error) setError(error.message);
    else {
      toast('Service recorded and reminder updated.');
      load();
    }
    setBusy(false);
  }
  async function updateBooking(id: string, status: string) {
    if (!supabase) return;
    const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
    if (error) setError(error.message);
    else {
      toast('Appointment status updated. Contact the customer directly with details.');
      load();
    }
  }
  async function reviewClaim(id: string, approve: boolean) {
    if (!supabase) return;
    const { error } = await supabase.rpc('review_ownership', { claim_id: id, approve });
    if (error) setError(error.message);
    else {
      toast('Ownership request reviewed.');
      load();
    }
  }
  if (authLoading) return <div className="empty-state">Checking access…</div>;
  if (!admin)
    return (
      <section className="empty-state container">
        <ShieldCheck size={40} />
        <h1>Dealer access only.</h1>
        <p>Sign in with an authorised dealership administrator account.</p>
        <Link className="button dark" to="/auth">
          Go to sign in <ArrowUpRight size={16} />
        </Link>
      </section>
    );
  return (
    <section className="container admin-page">
      <div className="dashboard-heading">
        <div>
          <div className="eyebrow">CLEM XOD AUTO · DEALER WORKSPACE</div>
          <h1>
            Your showroom.<em> Your control.</em>
          </h1>
        </div>
        <Link className="button outline" to="/dashboard">
          My garage
        </Link>
      </div>
      <div className="inventory-tabs">
        {['inventory', 'appointments', 'ownership', 'servicing'].map((t) => (
          <button key={t} className={tab === t ? 'active' : ''} onClick={() => setTab(t)}>
            {t}
          </button>
        ))}
      </div>
      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}
      {tab === 'inventory' && (
        <>
          <div className="section-heading">
            <h2>Vehicle inventory</h2>
            <button className="button orange" onClick={() => setEditing({})}>
              <Plus size={17} />
              Add vehicle
            </button>
          </div>
          {editing && (
            <div className="form-card admin-form">
              <h2>{editing.id ? 'Edit vehicle' : 'New vehicle'}</h2>
              <form onSubmit={save}>
                <div className="form-row">
                  {[
                    { key: 'brand', label: 'Brand', type: 'text' },
                    { key: 'model', label: 'Model', type: 'text' },
                    { key: 'year', label: 'Year', type: 'number' },
                    { key: 'price', label: 'Price (USD)', type: 'number' },
                    { key: 'engine', label: 'Engine', type: 'text' },
                    { key: 'mileage', label: 'Mileage (km)', type: 'number' },
                    { key: 'seats', label: 'Seats', type: 'number' },
                    { key: 'color', label: 'Colour', type: 'text' },
                  ].map((f) => (
                    <label key={f.key}>
                      {f.label}
                      <input
                        name={f.key}
                        type={f.type}
                        defaultValue={String(editing[f.key as keyof Car] ?? '')}
                        required={!['price', 'mileage'].includes(f.key)}
                        min={f.key === 'year' ? 1900 : 0}
                        max={f.key === 'year' ? 2100 : undefined}
                      />
                    </label>
                  ))}
                </div>
                <div className="form-row">
                  {[
                    {
                      key: 'body',
                      values: ['SUV', 'Sedan', 'Hatchback', 'Coupe', 'Truck', 'Van', 'Wagon'],
                    },
                    { key: 'fuel', values: ['Petrol', 'Diesel', 'Hybrid', 'Electric'] },
                    { key: 'transmission', values: ['Automatic', 'Manual'] },
                    { key: 'status', values: ['available', 'sold'] },
                  ].map((f) => (
                    <label key={f.key}>
                      {f.key}
                      <select
                        name={f.key}
                        defaultValue={String(editing[f.key as keyof Car] || f.values[0])}
                      >
                        {f.values.map((v) => (
                          <option key={v}>{v}</option>
                        ))}
                      </select>
                    </label>
                  ))}
                </div>
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="price_is_estimate"
                    defaultChecked={editing.price_is_estimate}
                  />{' '}
                  This is an estimated asking price
                </label>
                <label>
                  Pricing note
                  <textarea name="price_note" defaultValue={editing.price_note || ''} />
                </label>
                <label>
                  Market reference URL (optional)
                  <input type="url" name="price_source" defaultValue={editing.price_source || ''} />
                </label>
                <label>
                  Photographed mileage label, with original units
                  <input
                    name="mileage_display"
                    defaultValue={editing.mileage_display || ''}
                    placeholder="e.g. 130,478 mi (photo)"
                  />
                </label>
                <p className="small-print">
                  When you record a verified current odometer, clear the old photo label and update
                  the provenance note below. Numeric odometers are stored in kilometres.
                </p>
                <label>
                  Mileage and inspection notes
                  <textarea name="mileage_note" defaultValue={editing.mileage_note || ''} />
                </label>
                <label>
                  Photography note
                  <textarea name="photo_note" defaultValue={editing.photo_note || ''} />
                </label>
                <label>
                  Upload vehicle photos
                  <input
                    type="file"
                    name="photos"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                  />
                </label>
                <p className="small-print">
                  JPEG, PNG or WebP, up to 10 MB each. Photos appear in upload order. You can
                  reorder their URLs when editing.
                </p>
                <label>
                  Vehicle image URLs — one per line, in gallery order
                  <textarea
                    name="images"
                    rows={4}
                    defaultValue={editing.images?.join('\n')}
                    placeholder="https://…/front.jpg&#10;https://…/interior.jpg"
                  />
                </label>
                <label>
                  YouTube video ID (optional)
                  <input
                    name="video_id"
                    pattern="[A-Za-z0-9_-]{11}"
                    defaultValue={editing.video_id || ''}
                    placeholder="S5w-lD15gHY"
                  />
                </label>
                <label>
                  Description
                  <textarea
                    name="description"
                    required
                    rows={4}
                    defaultValue={editing.description}
                  />
                </label>
                <label>
                  Features — one per line
                  <textarea name="features" rows={4} defaultValue={editing.features?.join('\n')} />
                </label>
                <div className="form-row">
                  <button className="button orange" disabled={busy}>
                    {busy ? 'Saving…' : 'Save vehicle'}
                  </button>
                  <button type="button" className="button outline" onClick={() => setEditing(null)}>
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          )}
          <div className="admin-inventory">
            {cars
              .filter((c) => !c.sample)
              .map((c) => (
                <article key={c.id}>
                  <img
                    src={c.images[0] || '/images/inventory/bmw-x1-2019/78039696_Image_1.jpg'}
                    alt=""
                  />
                  <div>
                    <strong>
                      {c.year} {c.brand} {c.model}
                    </strong>
                    <span>{c.status}</span>
                  </div>
                  <button className="button outline small" onClick={() => setEditing(c)}>
                    Edit
                  </button>
                </article>
              ))}
          </div>
        </>
      )}
      {tab === 'appointments' && (
        <div className="admin-records">
          {!bookings.length && <p>No appointments yet.</p>}
          {bookings.map((b) => (
            <article key={b.id}>
              <div className="section-heading">
                <h3>
                  {b.name} · {b.kind}
                </h3>
                <span className="pill">{b.status}</span>
              </div>
              <p>
                {b.preferred_date} · {b.preferred_time} (Wyoming time)
              </p>
              <p>
                <a href={`mailto:${b.email}`}>{b.email}</a> · {b.phone}
              </p>
              <p className="preserve-lines">{b.message}</p>
              <select
                aria-label={`Status for ${b.name}`}
                value={b.status}
                onChange={(e) => updateBooking(b.id, e.target.value)}
              >
                {['pending', 'confirmed', 'completed', 'cancelled'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
              <p className="small-print">
                Status changes do not send emails. Contact the customer directly.
              </p>
            </article>
          ))}
        </div>
      )}
      {tab === 'servicing' && (
        <div className="admin-records">
          {!garage.length && <p>Verified customer vehicles will appear here.</p>}
          {garage.map((v) => (
            <article key={v.id}>
              <h3>
                {v.cars.brand} {v.cars.model}
              </h3>
              <p>Customer ID: {v.user_id}</p>
              <p>Next service: {v.next_service_date || 'Not scheduled'}</p>
              <form onSubmit={(e) => completeService(e, v.id)}>
                <label>
                  Service date
                  <input
                    name="service_date"
                    type="date"
                    max={new Date().toISOString().slice(0, 10)}
                    required
                  />
                </label>
                <label>
                  Service mileage (km)
                  <input
                    name="service_mileage"
                    type="number"
                    min={v.current_mileage}
                    defaultValue={v.current_mileage}
                    required
                  />
                </label>
                <label>
                  Next service date
                  <input name="next_date" type="date" required />
                </label>
                <label>
                  Work completed
                  <textarea name="notes" rows={3} maxLength={2000} required />
                </label>
                <button className="button dark" disabled={busy}>
                  Record service & update reminder
                </button>
              </form>
            </article>
          ))}
        </div>
      )}
      {tab === 'ownership' && (
        <div className="admin-records">
          {!claims.length && <p>No ownership requests yet.</p>}
          {claims.map((c) => (
            <article key={c.id}>
              <h3>{cars.find((x) => x.id === c.car_id)?.model || c.car_id}</h3>
              <p>Customer ID: {c.user_id}</p>
              <p>Purchase reference: {c.purchase_reference}</p>
              <span className="pill">{c.status}</span>
              {c.status === 'pending' && (
                <div className="dashboard-actions">
                  <button className="button dark small" onClick={() => reviewClaim(c.id, true)}>
                    Verify & approve
                  </button>
                  <button className="button outline small" onClick={() => reviewClaim(c.id, false)}>
                    Reject claim
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
