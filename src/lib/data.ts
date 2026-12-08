import inventory from './inventory.json';
export type Car = {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number | null;
  body: string;
  engine: string;
  fuel: string;
  transmission: string;
  mileage: number | null;
  seats: number;
  color: string;
  images: string[];
  video_id: string | null;
  description: string;
  features: string[];
  status: string;
  sample?: boolean;
  slug?: string;
  photo_note?: string;
  price_is_estimate?: boolean;
  price_note?: string;
  price_source?: string;
  mileage_display?: string | null;
  mileage_note?: string;
};
export const fallbackCars: Car[] = inventory;
export type Filters = {
  query: string;
  brand: string;
  body: string;
  budget: string;
  year: string;
  engine: string;
  sort: string;
};
export const emptyFilters: Filters = {
  query: '',
  brand: '',
  body: '',
  budget: '',
  year: '',
  engine: '',
  sort: 'featured',
};
export function filterCars(cars: Car[], f: Filters) {
  const result = cars.filter(
    (c) =>
      c.status === 'available' &&
      `${c.brand} ${c.model} ${c.year}`.toLowerCase().includes(f.query.toLowerCase()) &&
      (!f.brand || c.brand === f.brand) &&
      (!f.body || c.body === f.body) &&
      (!f.budget || (c.price !== null && c.price <= Number(f.budget))) &&
      (!f.year || c.year >= Number(f.year)) &&
      (!f.engine || c.engine === f.engine),
  );
  return f.sort === 'price-low'
    ? result.sort((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity))
    : f.sort === 'price-high'
      ? result.sort((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity))
      : f.sort === 'newest'
        ? result.sort((a, b) => b.year - a.year)
        : result;
}
export function serviceState(date: string | null, mileage: number, lastMileage: number) {
  if (!date) return { label: 'Schedule a service', due: true };
  const days = Math.ceil((new Date(date + 'T00:00:00').getTime() - Date.now()) / 86400000);
  return {
    label:
      days <= 0 || mileage - lastMileage >= 10000
        ? 'Service due'
        : days <= 30
          ? 'Service due soon'
          : 'Up to date',
    due: days <= 30 || mileage - lastMileage >= 10000,
  };
}
export const money = (n: number | null) =>
  n === null
    ? 'Contact for price'
    : new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: import.meta.env.VITE_CURRENCY || 'USD',
        maximumFractionDigits: 0,
      }).format(n);
export const dealer = {
  name: import.meta.env.VITE_DEALER_NAME || 'Clemxod Auto',
  email: import.meta.env.VITE_DEALER_EMAIL || 'clement@clemxytech.com',
  phone: import.meta.env.VITE_DEALER_PHONE || '+1 3076677574',
  address: import.meta.env.VITE_DEALER_ADDRESS || 'Sheridan, Wyoming, USA',
};
export const services = [
  {
    id: 'test-drive',
    title: 'Test drive & viewing',
    description:
      'Get behind the wheel. Meet your next car in person with a guided viewing and test drive.',
    price: 'By appointment',
    icon: 'car',
  },
  {
    id: 'inspection',
    title: 'Vehicle health check',
    description: 'A comprehensive inspection to understand your car, inside and out.',
    price: 'Request a quote',
    icon: 'check',
  },
  {
    id: 'maintenance',
    title: 'Scheduled maintenance',
    description: 'Oil, filters, brakes, and the essential care that keeps your car moving.',
    price: 'Request a quote',
    icon: 'wrench',
  },
  {
    id: 'detailing',
    title: 'Detailing & care',
    description: 'Bring back that new-car feeling with professional interior and exterior care.',
    price: 'Request a quote',
    icon: 'sparkles',
  },
];
