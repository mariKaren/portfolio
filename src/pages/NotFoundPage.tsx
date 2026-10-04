import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export default function NotFoundPage() {
    const prefersReducedMotion = useReducedMotion();

    const reveal = (delay: number) => ({
        initial: prefersReducedMotion ? false : { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6, delay, ease: "easeOut" as const },
    });

    return (
        <main className="tone-dark flex min-h-[calc(100svh-120px)] sm:min-h-[calc(100svh-85px)] flex-col justify-center px-6 pb-16 pt-28 sm:px-8 lg:px-12">
            <div className="mx-auto w-full max-w-7xl">
                <motion.p {...reveal(0)} className="text-outline font-display text-[clamp(6rem,22vw,14rem)] leading-none">
                    404
                </motion.p>

                <motion.h1 {...reveal(0.1)} className="heading-lead mt-8 max-w-2xl">
                    Esta página no existe.
                </motion.h1>

                <motion.p {...reveal(0.2)} className="body-copy mt-6 max-w-md text-fg/75">
                    Puede que el enlace esté mal escrito o que el contenido se haya movido.
                </motion.p>

                <motion.div {...reveal(0.3)} className="mt-10">
                    <Link
                        to="/"
                        className="inline-flex items-center gap-2 border border-fg bg-fg px-5 py-3.5 text-xxs uppercase tracking-[0.25em] text-bg transition-colors duration-300 hover:border-fg/50 hover:bg-wine hover:text-fg md:text-xs"
                    >
                        <ArrowLeft size={16} />
                        Volver al inicio
                    </Link>
                </motion.div>
            </div>
        </main>
    );
}
