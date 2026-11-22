import type { ReactNode, Ref } from "react";
import { motion, useReducedMotion, type MotionStyle } from "framer-motion";

type Tone = "dark" | "wine" | "light";

interface SectionBaseProps {
    id: string;
    tone: Tone;
    number: string;
    label: string;
    className?: string;
    // Capa decorativa absoluta que cubre toda la sección (va fuera del contenedor centrado)
    background?: ReactNode;
    // Estilos animados (por ejemplo el borde en cúpula de About)
    style?: MotionStyle;
    ref?: Ref<HTMLElement>;
    children: ReactNode;
}


export function SectionBase({ id, tone, number, label, className = "", background, style, ref, children }: SectionBaseProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.section
            ref={ref}
            id={id}
            style={style}
            className={`tone-${tone} relative overflow-hidden px-6 sm:px-8 lg:px-12 py-20 md:py-24 lg:py-32 ${className}`}
        >
            {background}

            <div className="relative mx-auto w-full max-w-7xl">
                <motion.h2
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    viewport={{ once: true, amount: 0.25 }}
                    className="mb-14 md:mb-16 flex items-center gap-5 text-xs font-semibold uppercase tracking-[0.3em] text-fg/85"
                >
                    <span aria-hidden="true" className="text-accent">{number}</span>
                    <span aria-hidden="true" className="h-px w-16 bg-fg/25" />
                    <span>{label}</span>
                </motion.h2>

                {children}
            </div>
        </motion.section>
    );
}
