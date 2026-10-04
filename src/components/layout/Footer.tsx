import { useLocation } from "react-router-dom";

export default function Footer() {
    const { pathname } = useLocation();
    const fromWine = pathname === "/";

    return (
        <footer className={`tone-dark px-6 font-secondary sm:px-8 lg:px-12 ${fromWine ? "bg-gradient-to-b from-wine to-bg" : "border-t border-fg/10"}`}>
            <div className={`mx-auto flex max-w-7xl flex-col items-center justify-center sm:justify-between gap-4 ${fromWine ? "pt-20 pb-8" : "h-30 sm:h-21"} text-sm text-fg/70 sm:flex-row`}>
                <p className="text-center sm:text-left">
                    © {new Date().getFullYear()} · Todos los derechos reservados.
                </p>

                <p className="text-xs font-semibold tracking-[0.2em]">
                    Diseñado y desarrollado por <span className="text-accent">Karen Mari</span>
                </p>
            </div>
        </footer>
    );
}
