import {arrowText} from './arrows.ts';
/** Presentation only: never edit question data, stored records, paths or values. */
export function studentText(text: string): string {
  const technical: string[] = [];
  const protectedText = text.replace(/https?:\/\/[^\s<>。．，、；「」]+|(?:[\p{L}\p{N}_*+-]+\.)+[\p{L}\p{N}_-]+/gu, value => {
    technical.push(value);
    return `\u0001${technical.length - 1}\u0002`;
  });
  return protectedText.replace(/[。．]/g, '\n').replace(/\.(?!\d)/g, '\n')
    .replace(/[ \t]*\n[ \t]*/g, '\n').replace(/\n+$/g, '')
    .replace(/\u0001(\d+)\u0002/g, (_, index) => technical[Number(index)]);
}
function childrenText(value: unknown): unknown {
  if (typeof value === 'string') return arrowText(studentText(value));
  return Array.isArray(value) ? value.map(childrenText) : value;
}
export function paperProps(type: unknown, props: unknown): unknown {
  if (typeof type !== 'string' || !props || typeof props !== 'object') return props;
  const p = props as Record<string, unknown>;
  if (['script', 'style', 'pre', 'code', 'textarea'].includes(type) || p['data-copy'] === 'technical') return props;
  const result = { ...p };
  if ('children' in p) result.children = ['text','tspan','option','title'].includes(type) ? (typeof p.children==='string'?studentText(p.children):p.children) : childrenText(p.children);
  for (const key of ['title', 'aria-label', 'placeholder']) {
    if (typeof p[key] === 'string') result[key] = studentText(p[key] as string);
  }
  return result;
}
