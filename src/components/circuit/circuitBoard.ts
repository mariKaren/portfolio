
interface Point {
    x: number;
    y: number;
}

interface Chip extends Point {
    s: number; // posición sobre la pista (largo recorrido) en el centro del chip
}

interface Trace {
    points: Point[];
}

interface Layout {
    points: Point[];
    lengths: number[]; // largo acumulado hasta cada punto
    chips: Chip[];
    meta: Chip;
    traces: Trace[];
    vias: Point[];
}

interface CircuitOptions {
    canvas: HTMLCanvasElement;
    count: number;
    getTarget: () => number; // avance del scroll, 0–1
    onActive: (index: number) => void; // parada al frente (count = meta)
    reducedMotion: boolean;
}

// Medidas en unidades de la placa
const CHIP_W = 220;
const CHIP_H = 130;
const SPACING = 900;
const START_Y = 300; // cerca del primer chip: el primer tramo es corto

// Scroll: el primer tramo (inicio → chip 1) pesa menos que los demás, así el 1 llega antes
export const FIRST_STOP_WEIGHT = 0.4;
// Margen para dar por llegada la corriente a un chip: el suavizado se acerca de forma asintótica y sin margen tardaría en "llegar"
const ARRIVAL_MARGIN = 0.04;
// Tramo extra al final: con la corriente ya en contacto, la escena sigue fija un rato antes de soltarse
const END_HOLD_WEIGHT = 0.6;
export const totalScrollWeight = (count: number) => FIRST_STOP_WEIGHT + count + END_HOLD_WEIGHT;
// Avance del scroll (0–1) en el que la corriente llega a cada chip
export const chipProgress = (index: number, count: number) => (FIRST_STOP_WEIGHT + index) / totalScrollWeight(count);

// Cámara
const CAMERA_HEIGHT = 650;
const CAMERA_BACK = 700; // distancia de la cámara detrás de la corriente
const TILT = (38 * Math.PI) / 180;
const NEAR = 220;
const FADE_START = 1800;
const FADE_END = 3600;

const COLORS = {
    fg: "245, 239, 234",
    gold: "201, 165, 122",
    chip: "36, 29, 29",
    chipOn: "74, 22, 33",
};

// Aleatorio con semilla: la placa sale igual en cada visita
function seeded(seed: number) {
    return () => {
        seed |= 0;
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);

// Recorrido con tramos rectos y diagonales a 45°, como una pista de circuito impreso.
// Entra a cada chip por abajo y sale por arriba.
function buildLayout(count: number, side: number): Layout {
    const points: Point[] = [{ x: 0, y: START_Y }];
    const chipEntries: number[] = [];

    const routeTo = (target: Point, halfHeight: number) => {
        const previous = points[points.length - 1];
        const entryY = target.y - halfHeight;
        const diagonalEnd = entryY - 120;
        const diagonalStart = diagonalEnd - Math.abs(target.x - previous.x);
        if (diagonalStart > previous.y) points.push({ x: previous.x, y: diagonalStart });
        points.push({ x: target.x, y: diagonalEnd });
        points.push({ x: target.x, y: entryY });
        chipEntries.push(points.length - 1);
    };

    const chipCenters: Point[] = [];
    for (let index = 0; index < count; index++) {
        const center = { x: (index % 2 === 0 ? -1 : 1) * side, y: (index + 1) * SPACING };
        chipCenters.push(center);
        routeTo(center, CHIP_H / 2);
        points.push({ x: center.x, y: center.y + CHIP_H / 2 }); // atraviesa el chip
    }
    const metaCenter = { x: 0, y: (count + 1) * SPACING };
    routeTo(metaCenter, 70);

    const lengths = [0];
    for (let index = 1; index < points.length; index++) {
        const a = points[index - 1];
        const b = points[index];
        lengths.push(lengths[index - 1] + Math.hypot(b.x - a.x, b.y - a.y));
    }

    const chips = chipCenters.map((center, index) => ({ ...center, s: lengths[chipEntries[index]] + CHIP_H / 2 }));
    const meta = { ...metaCenter, s: lengths[chipEntries[count]] };

    // Pistas decorativas: salen de los pines de cada chip y terminan en una vía, más algunas sueltas en la placa
    const random = seeded(7);
    const traces: Trace[] = [];
    const vias: Point[] = [];

    for (const chip of chips) {
        for (const direction of [-1, 1]) {
            for (let pin = 0; pin < 3; pin++) {
                if (random() < 0.3) continue;
                const startX = chip.x + direction * (CHIP_W / 2 + 14);
                const startY = chip.y - CHIP_H / 2 + 22 + pin * 43;
                const run = 40 + random() * 90;
                const turn = (random() < 0.5 ? -1 : 1) * (30 + random() * 60);
                const tail = 60 + random() * 160;
                const route = [
                    { x: startX, y: startY },
                    { x: startX + direction * run, y: startY },
                    { x: startX + direction * (run + Math.abs(turn)), y: startY + turn },
                    { x: startX + direction * (run + Math.abs(turn) + tail), y: startY + turn },
                ];
                traces.push({ points: route });
                vias.push(route[route.length - 1]);
            }
        }
    }

    const lastY = (count + 1) * SPACING;
    for (let index = 0; index < count * 9; index++) {
        const x = Math.round(((random() * 2 - 1) * 1100) / 20) * 20;
        const y = Math.round((START_Y + random() * (lastY - START_Y)) / 20) * 20;
        const route: Point[] = [{ x, y }];
        let current = { x, y };
        for (let step = 0; step < 3; step++) {
            const length = 60 + random() * 200;
            const kind = random();
            const sign = random() < 0.5 ? -1 : 1;
            current =
                kind < 0.45 ? { x: current.x, y: current.y + length }
                : kind < 0.75 ? { x: current.x + sign * length, y: current.y }
                : { x: current.x + sign * length * 0.7, y: current.y + length * 0.7 };
            route.push(current);
        }
        // Lejos de la pista principal, para no confundirse con ella
        if (Math.abs(x) < side + CHIP_W && Math.abs(current.x) < side + CHIP_W) continue;
        traces.push({ points: route });
        vias.push(route[0], current);
    }

    return { points, lengths, chips, meta, traces, vias };
}

// Punto de la pista a cierta distancia del inicio
function pointAt(layout: Layout, s: number): Point {
    const { points, lengths } = layout;
    if (s <= 0) return points[0];
    const total = lengths[lengths.length - 1];
    if (s >= total) return points[points.length - 1];
    let index = 1;
    while (lengths[index] < s) index++;
    const a = points[index - 1];
    const b = points[index];
    const t = (s - lengths[index - 1]) / (lengths[index] - lengths[index - 1]);
    return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

export function createCircuit({ canvas, count, getTarget, onActive, reducedMotion }: CircuitOptions) {
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Canvas 2D no disponible");
    const ctx = context;

    let width = 1;
    let height = 1;
    let mobile = false;
    let layout = buildLayout(count, 260);

    // Proyección
    let focal = 1;
    let centerX = 0;
    let centerY = 0;
    let cameraX = 0;
    let cameraZ = 0;

    const resize = () => {
        const rect = canvas.getBoundingClientRect();
        width = rect.width || 1;
        height = rect.height || 1;
        const ratio = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.round(width * ratio);
        canvas.height = Math.round(height * ratio);
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

        const nextMobile = width < 1024;
        if (nextMobile !== mobile || !layout) {
            mobile = nextMobile;
            layout = buildLayout(count, mobile ? 150 : 260);
        }
        // Desktop: el circuito a la izquierda y la tarjeta a la derecha. Mobile: circuito arriba y tarjeta abajo.
        focal = mobile ? height * 0.72 : height * 1.05;
        centerX = mobile ? width * 0.5 : width * 0.36;
        centerY = mobile ? height * 0.32 : height * 0.52;
        draw();
    };

    const project = (x: number, y: number) => {
        const dx = x - cameraX;
        const dz = y - cameraZ;
        const depth = CAMERA_HEIGHT * Math.sin(TILT) + dz * Math.cos(TILT);
        const up = -CAMERA_HEIGHT * Math.cos(TILT) + dz * Math.sin(TILT);
        return { x: centerX + (focal * dx) / depth, y: centerY - (focal * up) / depth, depth, scale: focal / depth };
    };

    const depthOf = (y: number) => CAMERA_HEIGHT * Math.sin(TILT) + (y - cameraZ) * Math.cos(TILT);
    const fade = (depth: number) => 1 - clamp01((depth - FADE_START) / (FADE_END - FADE_START));

    // Segmento recortado contra el plano cercano (lo que queda detrás de la cámara no se dibuja)
    const segment = (a: Point, b: Point, lineWidth: number, color: string, alpha: number) => {
        let from = a;
        let to = b;
        const depthA = depthOf(a.y);
        const depthB = depthOf(b.y);
        if (depthA < NEAR && depthB < NEAR) return;
        if (depthA < NEAR || depthB < NEAR) {
            const t = (NEAR - depthA) / (depthB - depthA);
            const cut = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
            if (depthA < NEAR) from = cut;
            else to = cut;
        }
        const p = project(from.x, from.y);
        const q = project(to.x, to.y);
        const visibility = fade((p.depth + q.depth) / 2) * alpha;
        if (visibility <= 0.01) return;
        ctx.strokeStyle = `rgba(${color}, ${visibility})`;
        // Con tope: muy cerca de la cámara la perspectiva engordaría el trazo de más
        ctx.lineWidth = Math.min(Math.max(lineWidth * ((p.scale + q.scale) / 2), 0.6), lineWidth * 1.6);
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(q.x, q.y);
        ctx.stroke();
    };

    const polyline = (points: Point[], lineWidth: number, color: string, alpha: number) => {
        for (let index = 1; index < points.length; index++) segment(points[index - 1], points[index], lineWidth, color, alpha);
    };

    const quad = (cx: number, cy: number, halfW: number, halfH: number) => {
        if (depthOf(cy - halfH) < NEAR) return null;
        return [project(cx - halfW, cy - halfH), project(cx + halfW, cy - halfH), project(cx + halfW, cy + halfH), project(cx - halfW, cy + halfH)];
    };

    const drawChip = (chip: Chip, label: string, on: boolean, isMeta: boolean) => {
        const halfW = isMeta ? 170 : CHIP_W / 2;
        const halfH = isMeta ? 70 : CHIP_H / 2;
        const corners = quad(chip.x, chip.y, halfW, halfH);
        if (!corners) return;
        const center = project(chip.x, chip.y);
        const alpha = fade(center.depth);
        if (alpha <= 0.01) return;

        // Pines a los costados
        const pins = isMeta ? 0 : 6;
        for (let pin = 0; pin < pins; pin++) {
            const y = chip.y - halfH + 14 + (pin * (CHIP_H - 28)) / (pins - 1);
            for (const direction of [-1, 1]) {
                segment({ x: chip.x + direction * halfW, y }, { x: chip.x + direction * (halfW + 14), y }, 3, on ? COLORS.gold : COLORS.fg, on ? 0.8 * alpha : 0.3 * alpha);
            }
        }

        ctx.beginPath();
        corners.forEach((corner, index) => (index === 0 ? ctx.moveTo(corner.x, corner.y) : ctx.lineTo(corner.x, corner.y)));
        ctx.closePath();
        // Encendido: halo dorado alrededor del chip
        if (on) {
            ctx.lineJoin = "round";
            ctx.lineWidth = 18 * center.scale;
            ctx.strokeStyle = `rgba(${COLORS.gold}, ${0.14 * alpha})`;
            ctx.stroke();
        }
        ctx.fillStyle = `rgba(${on ? COLORS.chipOn : COLORS.chip}, ${alpha})`;
        ctx.fill();
        ctx.lineWidth = Math.max(1.5 * center.scale, 0.8);
        ctx.strokeStyle = `rgba(${on ? COLORS.gold : COLORS.fg}, ${(on ? 0.95 : 0.3) * alpha})`;
        ctx.stroke();

        // Rótulo centrado en la forma que se ve (el centro proyectado queda corrido hacia el fondo por la perspectiva)
        // y en altura según el tamaño real de los dígitos, no de la caja de la fuente
        const labelX = corners.reduce((sum, corner) => sum + corner.x, 0) / 4;
        const labelY = corners.reduce((sum, corner) => sum + corner.y, 0) / 4;
        ctx.textAlign = "center";
        ctx.textBaseline = "alphabetic";
        ctx.fillStyle = `rgba(${on ? COLORS.gold : COLORS.fg}, ${(on ? 1 : 0.45) * alpha})`;
        ctx.font = `${Math.round((isMeta ? 34 : 52) * center.scale)}px Anton, Impact, sans-serif`;
        const metrics = ctx.measureText(label);
        ctx.fillText(label, labelX, labelY + (metrics.actualBoundingBoxAscent - metrics.actualBoundingBoxDescent) / 2);
    };

    let progress = reducedMotion ? 1 : getTarget();
    let lastActive = -1;
    let frame = 0;
    let running = false;

    function draw() {
        const stops = [0, ...layout.chips.map((chip) => chip.s), layout.meta.s];
        // Cada tramo entre chips ocupa el mismo scroll, sin importar el largo de la pista; el primero es más corto
        // Durante el tramo final la corriente se queda en contacto
        const weighted = Math.min(progress * totalScrollWeight(count), FIRST_STOP_WEIGHT + count);
        const index = weighted < FIRST_STOP_WEIGHT ? 0 : Math.min(1 + Math.floor(weighted - FIRST_STOP_WEIGHT), stops.length - 2);
        const local = index === 0 ? weighted / FIRST_STOP_WEIGHT : weighted - FIRST_STOP_WEIGHT - (index - 1);
        const headS = stops[index] + (stops[index + 1] - stops[index]) * Math.min(local, 1);
        const head = pointAt(layout, headS);

        // Proyecto activo: el último chip al que llegó la corriente (antes del primero, el primero)
        const reached = weighted < FIRST_STOP_WEIGHT - ARRIVAL_MARGIN ? -1 : Math.floor(weighted - FIRST_STOP_WEIGHT + ARRIVAL_MARGIN);
        const active = Math.min(Math.max(reached, 0), count);
        if (active !== lastActive) {
            lastActive = active;
            onActive(active);
        }

        // La cámara sigue a la corriente; en horizontal se mueve menos para que la pista "serpentee" en pantalla
        cameraZ = head.y - CAMERA_BACK;
        cameraX += (head.x * (mobile ? 0.75 : 0.55) - cameraX) * (reducedMotion ? 1 : 0.08);

        ctx.clearRect(0, 0, width, height);

        // Grilla de puntos de la placa
        const step = 80;
        const firstRow = Math.ceil((cameraZ - 200) / step) * step;
        for (let y = firstRow; y < cameraZ + 4200; y += step) {
            const rowDepth = depthOf(y);
            if (rowDepth < NEAR) continue;
            const alpha = fade(rowDepth) * 0.22;
            if (alpha <= 0.01) break;
            ctx.fillStyle = `rgba(${COLORS.fg}, ${alpha})`;
            for (let x = Math.round((cameraX - 1400) / step) * step; x <= cameraX + 1400; x += step) {
                const p = project(x, y);
                const size = Math.max(1.6 * p.scale, 0.8);
                ctx.fillRect(p.x - size / 2, p.y - size / 2, size, size);
            }
        }

        // Pistas decorativas y vías
        for (const trace of layout.traces) polyline(trace.points, 2, COLORS.fg, 0.12);
        for (const via of layout.vias) {
            if (depthOf(via.y) < NEAR) continue;
            const p = project(via.x, via.y);
            const alpha = fade(p.depth) * 0.25;
            if (alpha <= 0.01) continue;
            ctx.strokeStyle = `rgba(${COLORS.fg}, ${alpha})`;
            ctx.lineWidth = Math.max(1.5 * p.scale, 0.6);
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, 6 * p.scale, 6 * p.scale * Math.sin(TILT + 0.35), 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Pista principal: apagada completa y, encima, el tramo con corriente (halo ancho y tenue + trazo fino)
        polyline(layout.points, 4, COLORS.fg, 0.22);
        for (const [lineWidth, alpha] of [[16, 0.12], [4, 1]]) {
            for (let point = 1; point < layout.points.length; point++) {
                if (layout.lengths[point - 1] >= headS) break;
                const end = layout.lengths[point] <= headS ? layout.points[point] : head;
                segment(layout.points[point - 1], end, lineWidth, COLORS.gold, alpha);
            }
        }

        // Fuente de alimentación al inicio
        const source = layout.points[0];
        if (depthOf(source.y) > NEAR) {
            const p = project(source.x, source.y);
            ctx.strokeStyle = `rgba(${COLORS.gold}, ${fade(p.depth)})`;
            ctx.lineWidth = Math.max(3 * p.scale, 1);
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, 22 * p.scale, 22 * p.scale * Math.sin(TILT + 0.35), 0, 0, Math.PI * 2);
            ctx.stroke();
        }

        // Chips (de atrás hacia adelante, para que los cercanos queden encima)
        for (let chipIndex = layout.chips.length - 1; chipIndex >= 0; chipIndex--) {
            const chip = layout.chips[chipIndex];
            drawChip(chip, String(chipIndex + 1).padStart(2, "0"), headS >= chip.s - CHIP_H / 2, false);
        }
        drawChip(layout.meta, "CONTACTO", headS >= layout.meta.s - 1, true);

        // Corriente: punto luminoso en la punta
        if (depthOf(head.y) > NEAR) {
            const p = project(head.x, head.y);
            const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 26 * p.scale);
            glow.addColorStop(0, `rgba(${COLORS.gold}, 0.9)`);
            glow.addColorStop(1, `rgba(${COLORS.gold}, 0)`);
            ctx.fillStyle = glow;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 26 * p.scale, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = `rgba(${COLORS.fg}, 1)`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, Math.max(4 * p.scale, 2), 0, Math.PI * 2);
            ctx.fill();
        }
    }

    let lastTime = 0;
    const loop = (time: number) => {
        const target = reducedMotion ? 1 : getTarget();
        const elapsed = lastTime ? Math.min((time - lastTime) / 1000, 0.1) : 1 / 60;
        lastTime = time;

        // Suavizado: la corriente persigue al scroll (así la rueda del mouse no se nota a saltos), pero si el
        // scroll se adelanta mucho la alcanza rápido, para que al bajar de golpe no llegue tarde
        const distance = Math.abs(target - progress);
        const speed = distance > 0.08 ? 22 : 12;
        progress += (target - progress) * (1 - Math.exp(-speed * elapsed));
        if (Math.abs(target - progress) < 0.00005) progress = target;
        draw();
        frame = requestAnimationFrame(loop);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    return {
        start() {
            if (running) return;
            running = true;
            // Al volver a la sección arranca donde está el scroll, sin recorrer lo que quedó atrás
            lastTime = 0;
            progress = reducedMotion ? 1 : getTarget();
            frame = requestAnimationFrame(loop);
        },
        stop() {
            running = false;
            cancelAnimationFrame(frame);
        },
        dispose() {
            running = false;
            cancelAnimationFrame(frame);
            resizeObserver.disconnect();
        },
    };
}
