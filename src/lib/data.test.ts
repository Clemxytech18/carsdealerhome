import { describe, it, expect } from 'vitest';
import { emptyFilters, filterCars, sampleCars, serviceState } from './data';
describe('inventory search', () => {
  it('combines budget, model, year, engine and brand', () => {
    const result = filterCars(sampleCars, {
      ...emptyFilters,
      brand: 'Toyota',
      query: 'Venza',
      budget: '40000',
      year: '2024',
      engine: '2.5L Hybrid',
    });
    expect(result.map((c) => c.id)).toEqual(['toyota-venza-2024']);
  });
  it('excludes sold cars and orders numeric prices', () => {
    const result = filterCars([...sampleCars, { ...sampleCars[0], id: 'sold', status: 'sold' }], {
      ...emptyFilters,
      sort: 'price-low',
    });
    expect(result).toHaveLength(5);
    expect(result[0].model).toBe('Camry SE');
    expect(result.at(-1)?.model).toBe('RX 350');
  });
  it('returns no results instead of irrelevant suggestions', () => {
    expect(filterCars(sampleCars, { ...emptyFilters, budget: '1000' })).toEqual([]);
  });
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
