import { destinationList } from '@/data/sample/destinations';
import { places } from '@/data/sample/places';
import { noFilters, searchDestinations, searchPlaces } from '../search';

test('gardens under ¥80,000: screen 5.3', () => {
  const r = searchDestinations(destinationList, 'gardens', { ...noFilters, budget: 80_000 });
  expect(r.fits.map((d) => d.id).sort()).toEqual(['kanazawa', 'kyoto', 'nikko']);
});
test('island ferry is over the budget: screen 5.4', () => {
  const r = searchDestinations(destinationList, 'island ferry', { ...noFilters, budget: 80_000 });
  expect(r.fits).toEqual([]);
  expect(r.over?.id).toBe('naoshima');
  expect(searchDestinations(destinationList, 'island ferry', noFilters).fits[0]?.id).toBe('naoshima');
});
test('filters work together', () => {
  expect(searchDestinations(destinationList, '', { budget: null, minutes: 120, likes: ['Gardens'], rain: false }).fits.map((d) => d.id)).toEqual(['nikko']);
  expect(searchDestinations(destinationList, '', { ...noFilters, rain: true }).fits.some((d) => d.id === 'nikko')).toBe(false);
});
test('places by name, with or without accents and small mistakes in case', () => {
  const list = Object.values(places);
  expect(searchPlaces(list, 'SOBA')[0]?.id).toBe('soba');
  expect(searchPlaces(list, 'trains').map((p) => p.id)).toEqual(expect.arrayContaining(['museum', 'sagano']));
  expect(searchPlaces(list, '')).toEqual([]);
  expect(searchPlaces(list, 'zzz')).toEqual([]);
});
