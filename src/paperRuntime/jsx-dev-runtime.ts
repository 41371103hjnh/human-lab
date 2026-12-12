import { jsxDEV as original } from 'react/jsx-dev-runtime';
import { paperProps } from '../studentCopy.ts';
export { Fragment } from 'react/jsx-dev-runtime';
export type { JSX } from 'react/jsx-dev-runtime';
export const jsxDEV: typeof original = (type, props, key, isStatic, source, self) => original(type, paperProps(type, props), key, isStatic, source, self);
