import { jsx as originalJsx, jsxs as originalJsxs } from 'react/jsx-runtime';
import { paperProps } from '../studentCopy.ts';
export { Fragment } from 'react/jsx-runtime';
export type { JSX } from 'react/jsx-runtime';
export const jsx: typeof originalJsx = (type, props, key) => originalJsx(type, paperProps(type, props), key);
export const jsxs: typeof originalJsxs = (type, props, key) => originalJsxs(type, paperProps(type, props), key);
