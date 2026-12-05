/* ₹50k, ₹1.5L, ₹2Cr — short money labels for axes */
export function compactMoney(value) {
  const short = (n) => String(Math.round(n * 10) / 10);
  if (value >= 1e7) return `₹${short(value / 1e7)}Cr`;
  if (value >= 1e5) return `₹${short(value / 1e5)}L`;
  if (value >= 1e3) return `₹${short(value / 1e3)}k`;
  return `₹${Math.round(value)}`;
}

/* A top value for the y axis whose four steps are all round numbers */
export function niceCeiling(value) {
  if (value <= 0) return 100;
  const quarter = value / 4;
  const power = 10 ** Math.floor(Math.log10(quarter));
  const step = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((s) => s * power >= quarter);
  return step * power * 4;
}

/* A smooth line that never overshoots the data (monotone cubic) */
export function smoothPath(points) {
  if (points.length === 0) return "";
  if (points.length < 3) return `M ${points.map((p) => p.join(",")).join(" L ")}`;
  const slopes = points.slice(1).map(([x, y], i) => (y - points[i][1]) / (x - points[i][0]));
  const tangents = points.map((_, i) => {
    if (i === 0) return slopes[0];
    if (i === points.length - 1) return slopes[slopes.length - 1];
    const [a, b] = [slopes[i - 1], slopes[i]];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  return points.slice(1).reduce((path, [x, y], i) => {
    const [px, py] = points[i];
    const third = (x - px) / 3;
    return `${path} C ${px + third},${py + tangents[i] * third} ${x - third},${y - tangents[i + 1] * third} ${x},${y}`;
  }, `M ${points[0].join(",")}`);
}

export const axisDate = (monthly) => (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString("en-IN", monthly ? { month: "short", year: "2-digit" } : { day: "numeric", month: "short" });
