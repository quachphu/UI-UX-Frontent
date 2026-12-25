import type { Person } from '@/domain/types';

export const friends: Record<string, Person> = {
  kenji: { id: 'kenji', name: 'Kenji', slot: 2, foodNeeds: [], likes: 'Trains, coffee, old streets' },
  priya: { id: 'priya', name: 'Priya', slot: 3, foodNeeds: [], likes: 'Gardens, matcha, photos' },
  tomas: { id: 'tomas', name: 'Tomás', slot: 4, foodNeeds: [], likes: 'Trains, hiking, noodles' },
  elise: { id: 'elise', name: 'Elise', slot: 5, foodNeeds: ['Vegetarian'], likes: 'Art, small museums, markets' },
  noor: { id: 'noor', name: 'Noor', slot: 1, foodNeeds: ['Halal'], likes: 'Hot springs' },
  daniel: { id: 'daniel', name: 'Daniel', slot: 2, foodNeeds: [], likes: 'Deer, temples' },
  yuki: { id: 'yuki', name: 'Yuki', slot: 3, foodNeeds: [], likes: 'Cafes' },
};
