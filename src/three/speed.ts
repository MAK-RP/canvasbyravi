/**
 * Watches how long frames take. Slow devices first get a smaller picture, and then, if that
 * isn't enough, the 3D stops. Phones and old laptops should never pay for decoration.
 */
export function watchSpeed() {
  let last = 0;
  let count = 0;
  let total = 0;
  let strikes = 0;
  const check = (now: number): "ok" | "lower" | "stop" => {
    const gap = now - last;
    last = now;
    if (gap > 1000 || gap <= 0) return "ok";
    count++;
    if (count > 5) total += gap;
    if (count < 45) return "ok";
    const average = total / (count - 5);
    count = total = 0;
    if (average < 30) return "ok";
    strikes++;
    return strikes === 1 ? "lower" : average > 45 ? "stop" : "ok";
  };
  check.reset = () => {
    last = count = total = 0;
  };
  return check;
}
