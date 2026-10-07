import { useLocation } from "react-router-dom";

export default function Footer() {
    const { pathname } = useLocation();
    const fromWine = pathname === "/";

    return (
        <footer className={`px-6 font-secondary sm:px-8 lg:px-12 ${fromWine ? "tone-wine shadow-[inset_0_10px_18px_-14px_rgba(0,0,0,0.35)]" : "tone-dark border-t border-fg/10"}`}>

            <div className="mx-auto flex h-30 max-w-7xl flex-col items-center justify-center gap-4 text-sm text-fg/70 sm:h-21 sm:flex-row sm:justify-between">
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
