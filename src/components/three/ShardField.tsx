import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { createShardScene } from "./shardScene";
import { getDomeOffset } from "../../constants/dome";
import { isIntroReady, markIntroReady } from "../../lib/intro";

// Canvas fijo sobre el hero y About. Va dentro del contenedor de ambas secciones: solo anima mientras ese contenedor está en pantalla.
export default function ShardField() {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const prefersReducedMotion = useReducedMotion();

    useEffect(() => {
        const canvas = canvasRef.current;
        const zone = canvas?.parentElement;
        const about = document.getElementById("about");
        if (!canvas || !zone || !about) return;

        let scene: ReturnType<typeof createShardScene>;
        try {
            scene = createShardScene({
                canvas,
                reducedMotion: Boolean(prefersReducedMotion),
                skipIntro: isIntroReady(),
                onReady: markIntroReady,
                getMasks: () => Array.from(zone.querySelectorAll("[data-shard-mask]"), (element) => element.getBoundingClientRect()),
                getDome: () => {
                    const top = about.getBoundingClientRect().top;
                    return { top, depth: getDomeOffset(top, window.innerWidth, window.innerHeight) };
                },
            });
        } catch {
            // Sin WebGL el hero se ve igual, solo sin fragmentos
            markIntroReady();
            return;
        }

        let inView = false;
        const update = () => (inView && !document.hidden ? scene.start() : scene.stop());

        const observer = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            update();
        });
        observer.observe(zone);
        document.addEventListener("visibilitychange", update);

        return () => {
            observer.disconnect();
            document.removeEventListener("visibilitychange", update);
            scene.dispose();
        };
    }, [prefersReducedMotion]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-20 h-full w-full opacity-0"
        />
    );
}
