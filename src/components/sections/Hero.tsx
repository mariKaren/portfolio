import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowDown, Download } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Link as ScrollLink } from "react-scroll";
import { HEADER_HEIGHT } from "../../constants/layout";
import { markIntroReady, useIntroReady } from "../../lib/intro";

const EASE = [0.22, 1, 0.36, 1] as const;

// Si la escena 3D tarda o falla, el contenido aparece igual pasado este tiempo
const INTRO_FALLBACK_MS = 5000;

export default function Hero() {
    const prefersReducedMotion = useReducedMotion();
    const introReady = useIntroReady();

    useEffect(() => {
        if (prefersReducedMotion) {
            markIntroReady();
            return;
        }
        const timeout = window.setTimeout(markIntroReady, INTRO_FALLBACK_MS);
        return () => window.clearTimeout(timeout);
    }, [prefersReducedMotion]);

    // Entrada escalonada: arranca cuando estalla el cuadrado de vidrio
    const reveal = (delay: number, y = 24) => ({
        initial: { opacity: 0, y: prefersReducedMotion ? 0 : y },
        animate: introReady ? { opacity: 1, y: 0 } : undefined,
        transition: { duration: prefersReducedMotion ? 0.3 : 0.9, delay, ease: EASE },
    });

    return (
        <section
            id="hero"
            className="tone-dark sticky top-0 z-0 min-h-screen overflow-hidden px-6 sm:px-8 lg:px-12"
        >
            {/* Fondo */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(201,165,122,0.05),transparent_35%)]" />

            <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-center md:pt-4">
                {/* Presentación */}
                <motion.p
                    {...reveal(0.1, 12)}
                    className="text-sm text-fg/75 md:text-base"
                >
                    <span className="mr-1 md:mr-3 inline-block h-px w-4 md:w-8 bg-accent align-middle" />
                    Hola, soy <span className="text-fg">Karen Mari</span>
                    
                </motion.p>

                <h1 className="mt-6 font-display uppercase leading-[0.86]">
                    <motion.span
                        {...reveal(0.2, 40)}
                        className="block text-[clamp(4.2rem,min(15.5vw,24vh),13.5rem)] text-fg"
                    >
                        Full Stack
                    </motion.span>
                    <motion.span
                        {...reveal(0.35, 40)}
                        className="text-outline block text-[clamp(4.2rem,min(15.5vw,24vh),13.5rem)]"
                    >
                        Developer
                    </motion.span>
                </h1>

                {/* Descripción y redes a la izquierda, acciones a la derecha */}
                <div className="mt-10 flex flex-col gap-8 lg:mt-12 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                        <motion.p
                            {...reveal(0.5, 14)}
                            className="max-w-md text-base leading-6 text-fg/85 md:text-lg md:leading-8"
                        >
                            Transformo <span className="font-primary italic text-accent">ideas </span>en<span className="font-primary italic text-accent"> experiencias</span> digitales
                            intuitivas, funcionales y atractivas.
                        </motion.p>

                        <motion.div {...reveal(0.7, 14)} className="mt-6 flex items-center gap-5">
                            <a
                                href="https://github.com/mariKaren"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-fg/75 transition-colors duration-300 hover:text-accent"
                                aria-label="GitHub"
                                data-shard-mask
                            >
                                <FaGithub size={22} />
                            </a>
                            <a
                                href="https://www.linkedin.com/in/karen-mari/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-fg/75 transition-colors duration-300 hover:text-accent"
                                aria-label="LinkedIn"
                                data-shard-mask
                            >
                                <FaLinkedin size={22} />
                            </a>
                        </motion.div>
                    </div>

                    <motion.div {...reveal(0.6, 14)} className="flex items-center gap-4 justify-between max-w-sm mx-auto sm:mx-0 md:max-w-none md:justify-normal">
                        <ScrollLink
                            to="projects"
                            smooth
                            duration={1200}
                            offset={-HEADER_HEIGHT}
                            data-shard-mask
                            className="inline-flex cursor-pointer items-center gap-2 border border-fg bg-fg py-2 px-3 sm:px-5 sm:py-3 text-xxs md:text-xs uppercase tracking-[0.25em] text-bg transition-colors duration-300 hover:bg-wine hover:text-fg hover:border-fg/50"
                        >
                            Ver proyectos
                            <ArrowDown size={16} />
                        </ScrollLink>

                        <a
                            href="/cv/Mari_Karen.pdf"
                            download
                            data-shard-mask
                            className="inline-flex items-center gap-2 border border-fg/35 p-2 text-xxs uppercase tracking-[0.25em] text-fg transition-colors duration-300 hover:border-accent hover:text-accent md:text-xs sm:px-5 sm:py-3 "
                        >
                            <Download size={16} />
                            Descargar CV
                        </a>
                    </motion.div>
                </div>
            </div>

            {/* Indicador de scroll */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={introReady ? { opacity: 1 } : undefined}
                transition={{ duration: 1, delay: 1 }}
                className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2"
            >
                <ScrollLink
                    to="about"
                    smooth
                    duration={700}
                    offset={-HEADER_HEIGHT}
                    className="group flex cursor-pointer flex-col items-center gap-2"
                    aria-label="Ir a la sección Sobre mí"
                >
                    <span className="text-xxs uppercase tracking-[0.5em] text-fg/70 transition-colors duration-300 group-hover:text-accent">
                        Scroll
                    </span>
                    <div className="relative h-6 w-px overflow-hidden bg-fg/20">
                        <motion.div
                            className="absolute left-0 top-0 h-full w-full origin-top bg-accent"
                            initial={{ scaleY: 0 }}
                            animate={prefersReducedMotion ? { scaleY: 1 } : { scaleY: [0, 1, 0] }}
                            transition={
                                prefersReducedMotion
                                    ? { duration: 0.3 }
                                    : { duration: 2, repeat: Infinity, repeatDelay: 0.8, ease: "easeInOut" }
                            }
                        />
                    </div>
                </ScrollLink>
            </motion.div>
        </section>
    );
}
