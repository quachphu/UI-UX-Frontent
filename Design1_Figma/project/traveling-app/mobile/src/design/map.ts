import { useTheme } from './theme';

/** Colors of the drawn maps. */
const light = { land: '#E8EEF1', road: '#FFFFFF', water: '#B5C9D8', park: '#C9D5C3' };
const dark = { land: '#1A2227', road: '#2D383F', water: '#24425A', park: '#263A2B' };
export const useMapColors = () => (useTheme().dark ? dark : light);
