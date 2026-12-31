// PD position control of a mass with friction and a delayed actuator,
// simulated in the browser. Enough gain against the delay makes it unstable.
{
  const svg = document.getElementById('plot'), kp = document.getElementById('kp'),
        kd = document.getElementById('kd'), out = document.getElementById('verdict');
  const T = 8, dt = 0.005, delay = Math.round(0.08 / dt), friction = 0.8;

  const simulate = (p, d) => {
    let y = 0, v = 0; const q = Array(delay).fill(0), ys = [];
    for (let t = 0; t <= T; t += dt) {
      ys.push(y);
      q.push(p * (1 - y) - d * v);
      v += (q.shift() - friction * v) * dt;
      y += v * dt;
    }
    return ys;
  };
  const describe = ys => {
    const tail = ys.slice(-Math.round(1.5 / dt)), late = Math.max(...tail.map(y => Math.abs(y - 1)));
    const first = Math.max(...ys.slice(0, ys.length / 2).map(y => Math.abs(y - 1)));
    if (late > first * 0.95 && late > 0.3) return 'Unstable. The delay is winning.';
    const last = ys.findLastIndex(y => Math.abs(y - 1) > 0.02);
    const over = Math.round((Math.max(...ys) - 1) * 100);
    if (last >= ys.length - 2) return `Still moving after ${T} s` + (over > 1 ? `, ${over}% overshoot` : '');
    return `Settles in ${(last * dt).toFixed(1)} s, ` + (over > 1 ? `${over}% overshoot` : 'no overshoot');
  };
  const draw = () => {
    const w = svg.clientWidth, h = svg.clientHeight, ys = simulate(+kp.value, +kd.value);
    const X = i => i / (ys.length - 1) * w, Y = y => h - 28 - y * (h - 28) / 2.1;
    let grid = '';
    for (let s = 1; s < T; s++) grid += `<path class="grid" d="M${X(s / dt)} 0V${h - 28}"/><text x="${X(s / dt)}" y="${h - 8}" text-anchor="middle">${s} s</text>`;
    const line = ys.filter((_, i) => i % 4 === 0).map((y, i) => `${i ? 'L' : 'M'}${X(i * 4).toFixed(1)} ${Y(Math.max(-5, Math.min(7, y))).toFixed(1)}`).join('');
    svg.innerHTML = `<defs><clipPath id="c"><rect width="${w}" height="${h - 27}"/></clipPath></defs>${grid}
      <path class="axis" d="M0 ${h - 28}H${w}"/><path class="target" d="M0 ${Y(1)}H${w}"/>
      <path class="trace" clip-path="url(#c)" pathLength="1" d="${line}"/>
      <text x="${w - 4}" y="${Y(1) + 22}" text-anchor="end">target</text>`;
    out.textContent = describe(ys);
  };
  for (const s of [kp, kd]) s.addEventListener('input', () => { svg.classList.remove('first'); draw(); });
  svg.classList.add('first');
  const size = new ResizeObserver(draw); size.observe(svg);
}
