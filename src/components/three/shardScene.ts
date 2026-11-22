import * as THREE from "three";

/*
  Escena del hero. Con el scroll, About sube como cúpula y los
  fragmentos que quedan dentro de ella cambian de color (el shader compara cada píxel con la curva).
*/

export interface DomeState {
    top: number;   // borde superior de About en px desde arriba del viewport
    depth: number; // profundidad actual de la curva en px
}

interface ShardSceneOptions {
    canvas: HTMLCanvasElement;
    getDome: () => DomeState;
    reducedMotion: boolean;
    skipIntro: boolean;   // la intro ya se vio (volver a la home desde un proyecto)
    onReady: () => void;  // momento de mostrar el texto y el nav
    getMasks: () => DOMRect[]; // zonas donde no se dibujan fragmentos (botones): parecen pasar por detrás
}

const MAX_MASKS = 6;

interface Shard {
    mesh: THREE.Mesh;
    isHalf: boolean;      // una de las dos mitades del cuadrado inicial
    half: 1 | -1;         // mitad superior izquierda (1) o inferior derecha (-1)
    startRot: THREE.Vector3;
    targetX: number;      // posición final en pantalla, en fracción de medio ancho / medio alto
    targetY: number;
    targetZ: number;
    targetRot: THREE.Vector3;
    targetScale: number;
    delay: number;
    spin: number;
    phase: number;
    floatSpeed: number;
    drift: number;        // cuánto sube con el scroll (más lento que About, que así los alcanza)
}

const FOV = 35;
const CAMERA_Z = 10;

// Línea de tiempo de la intro (segundos)
const APPEAR_DURATION = 0.45;
const CRACK_START = 0.4;
const BURST_START = 0.85;
const BURST_DURATION = 1.8;
const READY_AT = BURST_START + 0.2;
const INTRO_END = BURST_START + BURST_DURATION + 0.5;

// Triángulo dentro de un cuadrado de 1×1: medio lado, separación de la diagonal y bisel
const HALF = 0.44;
const DIAGONAL_GAP = 0.05;
const THICKNESS = 0.06;
const BEVEL = 0.02;

// Colores en sRGB 0–1 (el shader los escribe tal cual)
const rgb = (hex: number) => new THREE.Vector3(((hex >> 16) & 255) / 255, ((hex >> 8) & 255) / 255, (hex & 255) / 255);

const PALETTE = {
    hero: { tint: rgb(0x9a2f42), edge: rgb(0xd9b88a), iri: rgb(0xe08a9c), alpha: 0.16 },
    about: { tint: rgb(0xf5efea), edge: rgb(0xf5efea), iri: rgb(0xc9a57a), alpha: 0.05 },
};

const vertexShader = /* glsl */ `
    varying vec3 vNormal;
    varying vec3 vViewDir;

    void main() {
        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPosition.xyz);
        gl_Position = projectionMatrix * mvPosition;
    }
`;

const fragmentShader = /* glsl */ `
    uniform vec3 uTintA;
    uniform vec3 uEdgeA;
    uniform vec3 uIriA;
    uniform float uAlphaA;
    uniform vec3 uTintB;
    uniform vec3 uEdgeB;
    uniform vec3 uIriB;
    uniform float uAlphaB;
    uniform vec2 uViewport;
    uniform vec2 uBuffer;
    uniform float uDomeTop;
    uniform float uDomeDepth;
    uniform float uOpacity;
    uniform vec4 uMasks[${MAX_MASKS}]; // x, y, ancho, alto en px
    uniform int uMaskCount;

    varying vec3 vNormal;
    varying vec3 vViewDir;

    void main() {
        vec2 px = vec2(gl_FragCoord.x, uBuffer.y - gl_FragCoord.y) * (uViewport / uBuffer);

        // Dentro de un botón no se dibuja: el fragmento queda "detrás"
        for (int i = 0; i < ${MAX_MASKS}; i++) {
            if (i >= uMaskCount) break;
            vec4 mask = uMasks[i];
            if (px.x > mask.x && px.x < mask.x + mask.z && px.y > mask.y && px.y < mask.y + mask.w) discard;
        }

        vec3 n = normalize(vNormal);
        vec3 v = normalize(vViewDir);

        // Vidrio: caras de frente casi transparentes, cantos y biseles brillantes
        float fresnel = pow(1.0 - abs(dot(n, v)), 2.5);
        vec3 light = normalize(vec3(-0.4, 0.8, 0.6));
        float diffuse = max(dot(n, light), 0.0);
        float specular = pow(max(dot(reflect(-light, n), v), 0.0), 48.0);

        // Lado de la cúpula: misma curva que el border-radius de About (media elipse a todo el ancho)
        float u = clamp((px.x - uViewport.x * 0.5) / (uViewport.x * 0.5), -1.0, 1.0);
        float boundary = uDomeTop + uDomeDepth * (1.0 - sqrt(1.0 - u * u));
        float inside = smoothstep(boundary - 1.0, boundary + 1.0, px.y);

        vec3 tint = mix(uTintA, uTintB, inside);
        vec3 edge = mix(uEdgeA, uEdgeB, inside);
        vec3 iri = mix(uIriA, uIriB, inside);
        float baseAlpha = mix(uAlphaA, uAlphaB, inside);

        // Corrimiento de color en los cantos según la orientación de la cara
        float shift = 0.5 + 0.5 * sin(dot(n, vec3(3.0, 5.0, 2.0)) * 2.0);
        vec3 edgeColor = mix(edge, iri, shift * 0.6);

        vec3 color = tint * (0.5 + 0.5 * diffuse) + edgeColor * fresnel * 1.6 + vec3(specular);
        float alpha = baseAlpha + fresnel * 0.7 + specular * 0.6;

        gl_FragColor = vec4(color, clamp(alpha, 0.0, 1.0) * uOpacity);
    }
`;

const random = (min: number, max: number) => min + Math.random() * (max - min);
const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
const lerp = (from: number, to: number, t: number) => from + (to - from) * t;
const easeOutQuart = (t: number) => 1 - Math.pow(1 - t, 4);
const easeOutBack = (t: number) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
const smoothstep = (edge0: number, edge1: number, x: number) => {
    const t = clamp01((x - edge0) / (edge1 - edge0));
    return t * t * (3 - 2 * t);
};

// Triángulo superior izquierdo del cuadrado, centrado en su baricentro (el inferior derecho es el mismo girado 180°)
function createShardGeometry() {
    const shape = new THREE.Shape();
    shape.moveTo(-HALF, -HALF + DIAGONAL_GAP);
    shape.lineTo(-HALF, HALF);
    shape.lineTo(HALF - DIAGONAL_GAP, HALF);
    shape.closePath();

    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: THICKNESS,
        bevelEnabled: true,
        bevelThickness: BEVEL,
        bevelSize: BEVEL,
        bevelSegments: 4,
        curveSegments: 1,
    });

    const centroidX = (-HALF - HALF + HALF - DIAGONAL_GAP) / 3;
    const centroidY = (-HALF + DIAGONAL_GAP + HALF + HALF) / 3;
    geometry.translate(-centroidX, -centroidY, -THICKNESS / 2);

    return { geometry, centroidX, centroidY };
}

// Posiciones finales repartidas por toda la pantalla: una celda por fragmento (en orden aleatorio) y un
// desplazamiento al azar dentro de ella. Los del centro van más al fondo para no tapar tanto el título.
function createTargets(count: number, aspect: number) {
    const cols = Math.max(2, Math.round(Math.sqrt(count * aspect)));
    const rows = Math.ceil(count / cols);
    const cells = Array.from({ length: cols * rows }, (_, index) => index).sort(() => Math.random() - 0.5);
    const span = 2.16;

    return cells.slice(0, count).map((cell) => {
        const col = cell % cols;
        const row = Math.floor(cell / cols);
        const x = -span / 2 + ((col + 0.5 + random(-0.42, 0.42)) * span) / cols;
        const y = -span / 2 + ((row + 0.5 + random(-0.42, 0.42)) * span) / rows;
        const central = Math.abs(x) < 0.45 && Math.abs(y) < 0.35;

        return {
            x,
            y,
            z: central ? random(-5, -3) : random(-2.5, 2),
            scale: random(0.32, 0.62) * (central ? 0.75 : 1),
        };
    });
}

export function createShardScene({ canvas, getDome, reducedMotion, skipIntro, onReady, getMasks }: ShardSceneOptions) {
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
    renderer.setClearColor(0x000000, 0);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 100);
    camera.position.z = CAMERA_Z;

    const group = new THREE.Group();
    scene.add(group);

    const uniforms = {
        uTintA: { value: PALETTE.hero.tint },
        uEdgeA: { value: PALETTE.hero.edge },
        uIriA: { value: PALETTE.hero.iri },
        uAlphaA: { value: PALETTE.hero.alpha },
        uTintB: { value: PALETTE.about.tint },
        uEdgeB: { value: PALETTE.about.edge },
        uIriB: { value: PALETTE.about.iri },
        uAlphaB: { value: PALETTE.about.alpha },
        uViewport: { value: new THREE.Vector2(1, 1) },
        uBuffer: { value: new THREE.Vector2(1, 1) },
        uDomeTop: { value: 0 },
        uDomeDepth: { value: 0 },
        uOpacity: { value: 0 },
        uMasks: { value: Array.from({ length: MAX_MASKS }, () => new THREE.Vector4()) },
        uMaskCount: { value: 0 },
    };

    const material = new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
    });

    const { geometry, centroidX, centroidY } = createShardGeometry();

    // Cantidad según la proporción de pantalla: menos fragmentos en mobile
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight, 1);
    const count = aspect >= 1.3 ? 32 : aspect >= 0.9 ? 26 : 20;
    const targets = createTargets(count, aspect);

    const shards: Shard[] = targets.map((target, index) => {
        const mesh = new THREE.Mesh(geometry, material);
        group.add(mesh);

        const isHalf = index < 2;
        const half = index === 1 ? -1 : 1;
        const baseRotZ = half === 1 ? 0 : Math.PI;

        return {
            mesh,
            isHalf,
            half,
            startRot: isHalf ? new THREE.Vector3(0, 0, baseRotZ) : new THREE.Vector3(random(-2, 2), random(-2, 2), random(-Math.PI, Math.PI)),
            targetX: target.x,
            targetY: target.y,
            targetZ: target.z,
            targetRot: new THREE.Vector3(random(-1.2, 1.2), random(-1.2, 1.2), baseRotZ + random(-Math.PI, Math.PI)),
            targetScale: target.scale,
            delay: isHalf ? 0 : random(0, 0.2),
            spin: random(-1, 1) * Math.PI,
            phase: random(0, Math.PI * 2),
            floatSpeed: random(0.5, 1.1),
            drift: random(0.15, 0.5),
        };
    });

    // Tamaño visible del plano z = 0
    let visibleWidth = 1;
    let visibleHeight = 1;

    const resize = () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) return;

        renderer.setPixelRatio(Math.min(window.devicePixelRatio, width < 768 ? 1.5 : 2));
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        visibleHeight = 2 * CAMERA_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
        visibleWidth = visibleHeight * camera.aspect;

        uniforms.uViewport.value.set(width, height);
        renderer.getDrawingBufferSize(uniforms.uBuffer.value);
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);
    resize();

    // Puntero normalizado (-1 a 1) para inclinar la escena
    const pointer = new THREE.Vector2();
    const onPointerMove = (event: PointerEvent) => {
        pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    };
    if (!reducedMotion) window.addEventListener("pointermove", onPointerMove);

    // Sin intro (movimiento reducido o volviendo a la home): arranca con los fragmentos ya repartidos
    const introOffset = reducedMotion || skipIntro ? INTRO_END : 0;
    if (!introOffset) group.rotation.set(-0.2, 0.3, 0);
    const startTime = performance.now();
    let readySent = false;
    let frame = 0;
    let running = false;
    let cleared = false;

    const render = () => {
        const time = (performance.now() - startTime) / 1000 + introOffset;
        const idleTime = reducedMotion ? 0 : time;

        if (!readySent && time >= READY_AT) {
            readySent = true;
            onReady();
        }

        const dome = getDome();
        const height = canvas.clientHeight || 1;
        const scroll = clamp01(1 - dome.top / height); // 0: About abajo, 1: About arriba

        uniforms.uDomeTop.value = dome.top;
        uniforms.uDomeDepth.value = dome.depth;

        // Los botones recién existen a la vista después de la intro
        const masks = readySent ? getMasks().slice(0, MAX_MASKS) : [];
        masks.forEach((rect, index) => uniforms.uMasks.value[index].set(rect.x, rect.y, rect.width, rect.height));
        uniforms.uMaskCount.value = masks.length;

        const fadeIn = introOffset ? 1 : clamp01(time / 0.5);
        uniforms.uOpacity.value = fadeIn * (1 - smoothstep(0.6, 0.95, scroll));

        // About ya tapa todo: no hace falta dibujar
        if (uniforms.uOpacity.value <= 0) {
            if (!cleared) {
                renderer.clear();
                cleared = true;
            }
            return;
        }
        cleared = false;

        const square = Math.min(visibleWidth * 0.55, visibleHeight * 0.34);
        const unit = Math.max(visibleWidth / 5.5, visibleHeight / 6);
        const appear = easeOutBack(clamp01(time / APPEAR_DURATION));
        const crack = smoothstep(CRACK_START, BURST_START, time);
        const tremble = Math.sin(time * 45) * 0.012 * crack;

        for (const shard of shards) {
            const progress = clamp01((time - BURST_START - shard.delay) / BURST_DURATION);
            const eased = easeOutQuart(progress);
            const flight = Math.sin(Math.PI * eased); // pico a mitad del vuelo
            const spinDirection = Math.sign(shard.spin) || 1;

            // Punto de partida: las mitades forman el cuadrado y se separan por la diagonal; el resto nace en el centro
            let startX = 0;
            let startY = 0;
            let startScale = 0;
            if (shard.isHalf) {
                const split = crack * 0.05 * square * shard.half;
                startX = centroidX * shard.half * square - split;
                startY = centroidY * shard.half * square + split;
                startScale = square * appear;
            }

            // La perspectiva acerca al centro lo que está al fondo: se compensa para respetar la posición en pantalla
            const depthFactor = (CAMERA_Z - shard.targetZ) / CAMERA_Z;
            const targetX = (shard.targetX * visibleWidth * depthFactor) / 2;
            const targetY = (shard.targetY * visibleHeight * depthFactor) / 2;

            shard.mesh.position.set(
                lerp(startX, targetX, eased),
                lerp(startY, targetY, eased)
                    + Math.sin(idleTime * shard.floatSpeed + shard.phase) * 0.12 * eased
                    + scroll * visibleHeight * shard.drift,
                lerp(0, shard.targetZ, eased) + flight * 2,
            );

            shard.mesh.rotation.set(
                lerp(shard.startRot.x + (1 - appear) * 0.6, shard.targetRot.x, eased) + flight * shard.spin + idleTime * 0.12 * spinDirection * eased + scroll * 1.5 * spinDirection,
                lerp(shard.startRot.y, shard.targetRot.y, eased) + idleTime * 0.08 * eased + scroll * 0.8,
                lerp(shard.startRot.z + tremble, shard.targetRot.z, eased),
            );

            shard.mesh.scale.setScalar(lerp(startScale, shard.targetScale * unit, eased));
        }

        // Inclinación suave hacia el puntero; antes de estallar, el cuadrado se ladea para que los biseles tomen luz
        const introTilt = 1 - smoothstep(BURST_START, BURST_START + 0.8, time);
        group.rotation.y += (pointer.x * 0.12 + introTilt * 0.3 - group.rotation.y) * 0.05;
        group.rotation.x += (pointer.y * 0.08 - introTilt * 0.2 - group.rotation.x) * 0.05;

        renderer.render(scene, camera);
        canvas.style.opacity = "1";
    };

    const loop = () => {
        render();
        frame = requestAnimationFrame(loop);
    };

    return {
        start() {
            if (running) return;
            running = true;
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
            window.removeEventListener("pointermove", onPointerMove);
            geometry.dispose();
            material.dispose();
            renderer.dispose();
        },
    };
}
