// The sachet's outline, in the printed artwork's own coordinates. Pure, so
// the server can draw the first picture and the browser can tear it.
export const LEFT = 112;
export const TOP = 87;
export const WIDTH = 658;
export const HEIGHT = 912;
export const TEAR = 160;
export const RIGHT = LEFT + WIDTH;
const BOTTOM = TOP + HEIGHT;
const STEP = 7;
export const RATIO = HEIGHT / WIDTH;
export const VIEW_BOX = `${LEFT} ${TOP} ${WIDTH} ${HEIGHT}`;

/** The torn edge is never quite straight. */
export const jag = (x: number) =>
  Math.sin(x * 0.31) * 1.1 +
  Math.sin(x * 0.83 + 1) * 0.9 +
  Math.sin(x * 0.07) * 1.6;

/** The torn edge, left to right. `bow` 0 is closed, 1 is an open mouth. */
export function tornEdge(bow: number): string {
  let d = "";
  for (let x = LEFT; x <= RIGHT; x += STEP) {
    const dip = bow * 30 * Math.sin((Math.PI * (x - LEFT)) / WIDTH);
    d += `${d ? "L" : "M"}${x} ${(TEAR + jag(x) + dip).toFixed(1)}`;
  }
  return d;
}

function pinkedBottom(): string {
  let d = "";
  for (let i = 0, x = RIGHT; x > LEFT; i++, x -= STEP)
    d += `L${x} ${BOTTOM - (i % 2 ? 7 : 0)}`;
  return `${d}L${LEFT} ${BOTTOM}Z`;
}

/** Everything below the tear. */
export const bodyShape = (bow: number) => tornEdge(bow) + pinkedBottom();

/** The whole unopened sachet. */
export function wholeShape(): string {
  let d = "";
  for (let i = 0, x = LEFT; x <= RIGHT; i++, x += STEP)
    d += `${d ? "L" : "M"}${x} ${TOP + (i % 2 ? 0 : 7)}`;
  return d + pinkedBottom();
}
