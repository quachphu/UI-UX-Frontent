import { Easing } from 'react-native-reanimated';

/** Values from the movement table in SPEC.md, section 7. */
export const EASE_OUT = Easing.bezier(0.23, 1, 0.32, 1);
export const EASE_SHEET = Easing.bezier(0.32, 0.72, 0, 1);
export const duration = { press: 100, fade: 150, sheet: 200, toast: 300, toastStay: 2000, stampWait: 250, stampLift: 220, stampLand: 160 } as const;
export const sheetSpring = { duration: 300, dampingRatio: 0.9 } as const;
export const dragSpring = { duration: 400, dampingRatio: 0.8 } as const;
