import { describe, it, expect } from 'vitest';
import { emptyFilters, filterCars, fallbackCars, serviceState } from './data';
const pricedFixtures = fallbackCars.map((car, i) => ({
  ...car,
  price: [28500, 39800, 23900, 12500, 45900][i],
}));
describe('inventory search', () => {
  it('combines budget, model, year, engine and brand', () => {
    const result = filterCars(pricedFixtures, {
      ...emptyFilters,
      brand: 'Toyota',
      query: 'Venza',
      budget: '40000',
      year: '2024',
      engine: '2.5L Hybrid',
    });
    expect(result.map((c) => c.id)).toEqual([fallbackCars[1].id]);
  });
  it('excludes sold cars and orders numeric prices', () => {
    const result = filterCars(
      [...pricedFixtures, { ...pricedFixtures[0], id: 'sold', status: 'sold' }],
      {
        ...emptyFilters,
        sort: 'price-low',
      },
    );
    expect(result).toHaveLength(5);
    expect(result[0].model).toBe('ML 350 4MATIC');
    expect(result.at(-1)?.model).toBe('RX 350 Base');
  });
  it('returns no results instead of irrelevant suggestions', () => {
    expect(filterCars(pricedFixtures, { ...emptyFilters, budget: '1000' })).toEqual([]);
  });
});
it('keeps unknown prices out of budget matches and sorts them last', () => {
  const cars = [{ ...fallbackCars[0], price: null }, pricedFixtures[0]];
  expect(filterCars(cars, { ...emptyFilters, budget: '50000' })).toHaveLength(1);
  expect(filterCars(cars, { ...emptyFilters, sort: 'price-low' }).at(-1)?.price).toBeNull();
  expect(filterCars(cars, { ...emptyFilters, sort: 'price-high' }).at(-1)?.price).toBeNull();
});
describe('service reminders', () => {
  it('flags missing schedules', () => expect(serviceState(null, 0, 0).due).toBe(true));
  it('flags elapsed mileage even for future scheduled dates', () =>
    expect(serviceState('2099-01-01', 20000, 5000).label).toBe('Service due'));
  it('flags overdue dates', () =>
    expect(serviceState('2020-01-01', 5000, 5000).label).toBe('Service due'));
  it('recognises a future service below mileage threshold', () =>
    expect(serviceState('2099-01-01', 6000, 5000).due).toBe(false));
});
