/**
 * Watches how long frames take. Slow devices first get a smaller picture, and then, if that
 * isn't enough, the 3D stops. Phones and old laptops should never pay for decoration.
 */
const SKIP = 3;

/** Ordinary screens get more dots than they have, which smooths fine edges. watchSpeed lowers this if the device can't keep up. */
export const sharpness = () => Math.min(2, Math.max(1.5, devicePixelRatio));

export function watchSpeed() {
  let last = 0;
  let count = 0;
  let total = 0;
  let strikes = 0;
  const check = (now: number): "ok" | "lower" | "stop" => {
    const gap = now - last;
    last = now;
    if (gap <= 0 || gap > 5000) return "ok";
    count++;
    // The first frames are always slow, while pictures load.
    if (count > SKIP) total += gap;
    // Very slow devices don't get to finish the full count: two seconds of waiting is enough to know.
    if (count < 45 && total < 2000) return "ok";
    const average = total / (count - SKIP);
    count = total = 0;
    if (average < 30) return "ok";
    if (average > 120) return "stop";
    strikes++;
    return strikes === 1 ? "lower" : average > 45 ? "stop" : "ok";
  };
  check.reset = () => {
    last = count = total = 0;
  };
  return check;
}
