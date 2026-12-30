const CELL = 8;
const MAX_HEAT = 36;
const REST_DECAY = 2.4;
const BURN_DECAY = 0.12;
const COOL_DECAY = 1;
const OUTSIDE_DECAY = 5;
const STEP_MS = 4;
const MAX_STEPS_PER_FRAME = 8;
const SETTLE_STEPS = 90;
const SPREAD = 10;
const COVERED_RATIO = 0.95;
const MAX_RISES = 3;

const PALETTE: [minHeat: number, rgb: [number, number, number]][] = [
  [29, [160, 28, 48]],
  [21, [190, 41, 35]],
  [13, [221, 78, 26]],
  [6, [242, 112, 29]],
  [0.5, [251, 157, 33]],
];

type Zone = { left: number; right: number; top: number };
type Mode = "rest" | "burning" | "cooling";

export type Box = { left: number; right: number; top: number };

export const createFire = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext("2d")!;
  let columns = 0;
  let rows = 0;
  let heat = new Float32Array(0);
  let image = context.createImageData(1, 1);
  let mode: Mode = "rest";
  let zone: Zone = { left: 0, right: 0, top: 0 };
  let stepsLeft = 0;
  let burnSteps = 0;
  let frame = 0;
  let previous = 0;
  let onCovered: (() => void) | undefined;

  const decayAt = (x: number, y: number): number => {
    if (mode === "rest" || x < zone.left - SPREAD || x > zone.right + SPREAD) return REST_DECAY;
    if (y <= zone.top) return OUTSIDE_DECAY;
    return mode === "burning" ? BURN_DECAY : COOL_DECAY;
  };

  const step = () => {
    for (let y = 1; y < rows; y += 1) {
      for (let x = 0; x < columns; x += 1) {
        const source = heat[y * columns + x];
        const drift = Math.floor(Math.random() * 3) - 1;
        const target = Math.min(columns - 1, Math.max(0, x + drift));
        const cooled = source - Math.random() * 2 * decayAt(x, y);
        heat[(y - 1) * columns + target] = Math.max(0, cooled);
      }
    }
  };

  const draw = () => {
    for (let i = 0; i < heat.length; i += 1) {
      const shade = PALETTE.find(([minHeat]) => heat[i] >= minHeat);
      const [red, green, blue] = shade ? shade[1] : [0, 0, 0];
      image.data[i * 4] = red;
      image.data[i * 4 + 1] = green;
      image.data[i * 4 + 2] = blue;
      image.data[i * 4 + 3] = shade ? 255 : 0;
    }
    context.putImageData(image, 0, 0);
  };

  const isCovered = (): boolean => {
    const row = Math.min(rows - 1, zone.top + 1) * columns;
    let hot = 0;
    for (let x = zone.left; x <= zone.right; x += 1) {
      if (heat[row + x] >= 0.5) hot += 1;
    }
    return hot >= (zone.right - zone.left + 1) * COVERED_RATIO;
  };

  const tick = (now: number) => {
    const steps = Math.min(MAX_STEPS_PER_FRAME, Math.max(1, Math.round((now - previous) / STEP_MS)));
    previous = now;
    for (let i = 0; i < steps; i += 1) step();
    draw();

    if (mode === "burning") {
      burnSteps += steps;
      if (onCovered && (isCovered() || burnSteps > rows * MAX_RISES)) {
        onCovered();
        onCovered = undefined;
      }
    } else {
      stepsLeft -= steps;
      if (stepsLeft <= 0) {
        if (mode === "rest") {
          frame = 0;
          return;
        }
        mode = "rest";
        stepsLeft = SETTLE_STEPS;
      }
    }
    frame = requestAnimationFrame(tick);
  };

  const run = () => {
    if (frame) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  };

  return {
    resize(width: number, height: number) {
      columns = Math.max(1, Math.ceil(width / CELL));
      rows = Math.max(1, Math.ceil(height / CELL));
      canvas.width = columns;
      canvas.height = rows;
      heat = new Float32Array(columns * rows);
      heat.fill(MAX_HEAT, (rows - 1) * columns);
      image = context.createImageData(columns, rows);
      for (let i = 0; i < SETTLE_STEPS; i += 1) step();
      draw();
    },
    burn(box: Box): Promise<void> {
      zone = {
        left: Math.max(0, Math.floor(box.left / CELL)),
        right: Math.min(columns - 1, Math.ceil(box.right / CELL) - 1),
        top: Math.max(0, Math.floor(box.top / CELL) - 1),
      };
      mode = "burning";
      burnSteps = 0;
      return new Promise((resolve) => {
        onCovered = resolve;
        run();
      });
    },
    cool() {
      mode = "cooling";
      stepsLeft = SETTLE_STEPS;
      run();
    },
    destroy() {
      cancelAnimationFrame(frame);
    },
  };
};

export type Fire = ReturnType<typeof createFire>;
