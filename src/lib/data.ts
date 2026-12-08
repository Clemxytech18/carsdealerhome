export type Car = {
  id: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  body: string;
  engine: string;
  fuel: string;
  transmission: string;
  mileage: number;
  seats: number;
  color: string;
  images: string[];
  video_id: string | null;
  description: string;
  features: string[];
  status: string;
  sample?: boolean;
};
export const sampleCars: Car[] = [
  {
    id: 'bmw-x1-2019',
    brand: 'BMW',
    model: 'X1 xDrive28i',
    year: 2019,
    price: 28500,
    body: 'SUV',
    engine: '2.0L Turbo',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileage: 42000,
    seats: 5,
    color: 'Mineral white',
    images: ['/images/car-2.jpg'],
    video_id: 'S5w-lD15gHY',
    description:
      'A compact luxury SUV that brings together everyday versatility and the joy of driving. Explore the supplied video tour and contact the dealer to confirm the specification of the actual vehicle.',
    features: [
      'All-wheel drive',
      'Panoramic sunroof',
      'Leather interior',
      'Parking sensors',
      'Bluetooth',
      'Power tailgate',
    ],
    status: 'available',
    sample: true,
  },
  {
    id: 'toyota-venza-2024',
    brand: 'Toyota',
    model: 'Venza XLE',
    year: 2024,
    price: 39800,
    body: 'SUV',
    engine: '2.5L Hybrid',
    fuel: 'Hybrid',
    transmission: 'Automatic',
    mileage: 8500,
    seats: 5,
    color: 'Coastal gray',
    images: ['/images/car-1.jpg'],
    video_id: '865McO71WQs',
    description:
      'Thoughtful comfort meets hybrid efficiency. Discover the Toyota Venza in the supplied video tour and arrange an in-person visit to verify condition and equipment.',
    features: [
      'Hybrid powertrain',
      'All-wheel drive',
      'Heated seats',
      'Apple CarPlay',
      'Blind spot monitoring',
      'Adaptive cruise control',
    ],
    status: 'available',
    sample: true,
  },
  {
    id: 'mercedes-2021',
    brand: 'Mercedes-Benz',
    model: 'E 350',
    year: 2021,
    price: 42500,
    body: 'Sedan',
    engine: '2.0L Turbo',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileage: 28000,
    seats: 5,
    color: 'Obsidian black',
    images: ['/images/car-3.jpg'],
    video_id: null,
    description:
      'A refined daily drive with a spacious cabin and confident road manners. This is a demonstration listing; availability and specifications require dealer confirmation.',
    features: [
      'Leather interior',
      'Navigation',
      'Dual-zone climate',
      'LED headlights',
      'Reverse camera',
    ],
    status: 'available',
    sample: true,
  },
  {
    id: 'lexus-2022',
    brand: 'Lexus',
    model: 'RX 350',
    year: 2022,
    price: 45900,
    body: 'SUV',
    engine: '3.5L V6',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileage: 19500,
    seats: 5,
    color: 'Pearl white',
    images: ['/images/car-4.jpg'],
    video_id: null,
    description:
      'A comfortable SUV for the journeys that matter. Demonstration inventory, with final details to be provided by the dealership.',
    features: [
      'Premium audio',
      'Leather interior',
      'Power seats',
      'Parking assist',
      'Keyless entry',
    ],
    status: 'available',
    sample: true,
  },
  {
    id: 'toyota-2020',
    brand: 'Toyota',
    model: 'Camry SE',
    year: 2020,
    price: 23900,
    body: 'Sedan',
    engine: '2.5L 4-cylinder',
    fuel: 'Petrol',
    transmission: 'Automatic',
    mileage: 36000,
    seats: 5,
    color: 'Silver',
    images: ['/images/car-5.jpg'],
    video_id: null,
    description:
      'Easy to live with and ready for your everyday plans. This sample listing illustrates how your actual inventory will appear.',
    features: ['Apple CarPlay', 'Reverse camera', 'Lane assist', 'Alloy wheels', 'Cruise control'],
    status: 'available',
    sample: true,
  },
];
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
      (!f.budget || c.price <= Number(f.budget)) &&
      (!f.year || c.year >= Number(f.year)) &&
      (!f.engine || c.engine === f.engine),
  );
  return f.sort === 'price-low'
    ? result.sort((a, b) => a.price - b.price)
    : f.sort === 'price-high'
      ? result.sort((a, b) => b.price - a.price)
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
export const money = (n: number) =>
  new Intl.NumberFormat('en-US', {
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
