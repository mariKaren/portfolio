import { useEffect, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Link as ScrollLink, animateScroll } from "react-scroll";
import { Link as RouterLink, useLocation } from "react-router-dom";
import { HEADER_HEIGHT } from "../../constants/layout";
import { projects } from "../../constants/projects";
import { useIntroReady } from "../../lib/intro";

type NavLink = {
    name: string;
    href: string;
};

const links: NavLink[] = [
    { name: "Sobre mí", href: "about" },
    { name: "Experiencia", href: "experience" },
    { name: "Proyectos", href: "projects" },
    { name: "Herramientas", href: "technology" },
    { name: "Contacto", href: "contact" },
];

const EASE = [0.76, 0, 0.24, 1] as const;

interface SectionLinkProps {
    to: string;
    isHome: boolean;
    className: string;
    activeClass?: string;
    duration?: number;
    onClick?: () => void;
    children: ReactNode;
}

// En la home hace scroll suave a la sección; en otras páginas navega a /#seccion
function SectionLink({ to, isHome, className, activeClass, duration = 1200, onClick, children }: SectionLinkProps) {
    if (isHome) {
        return (
            <ScrollLink
                to={to}
                smooth={true}
                duration={duration}
                offset={-HEADER_HEIGHT} // compensa el header fijo
                spy={true}
                className={className}
                activeClass={activeClass}
                onClick={onClick}
            >
                {children}
            </ScrollLink>
        );
    }

    return (
        <RouterLink to={{ pathname: "/", hash: `#${to}` }} className={className} onClick={onClick}>
            {children}
        </RouterLink>
    );
}

export default function Header() {
    const [open, setOpen] = useState(false);
    const [pastHero, setPastHero] = useState(false);
    const { pathname } = useLocation();
    const isHome = pathname === "/";
    // Solo si el proyecto existe; un slug inválido muestra la 404 y el header queda como en la home
    const isProjectPage = projects.some((project) => pathname === `/projects/${project.slug}`);
    const prefersReducedMotion = useReducedMotion();
    // En la home el nav entra junto con el texto del hero, después de la intro
    const introReady = useIntroReady();

    // Bloquea el scroll del body mientras el menú está abierto
    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "";
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    // En la home detecta cuándo el hero queda detrás del header
    useEffect(() => {
        const handleScroll = () => {
            const hero = isHome ? document.getElementById("hero") : null;
            setPastHero(hero ? window.scrollY >= hero.offsetHeight - HEADER_HEIGHT : false);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => window.removeEventListener("scroll", handleScroll);
    }, [isHome]);

    const brandClassName = "relative z-10 cursor-pointer font-primary text-lg font-bold tracking-[0.1em] text-accent transition-colors duration-300";
    // Home: transparente sobre el hero y claro con borde inferior al pasarlo. Proyecto y menú mobile abierto: borravino.
    const headerTone = open || isProjectPage ? "tone-wine" : pastHero ? "tone-light" : "tone-dark";
    const showHeaderSurface = isProjectPage || pastHero || open;
    const showHeaderBorder = pastHero && !open;

    return (
        <header
            className={`${headerTone} fixed left-0 top-0 z-50 w-full !bg-transparent font-secondary transition-opacity duration-700 ease-out ${
                introReady ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
        >
            <div
                className={`absolute inset-0 -z-10 border-b transition-[background-color,backdrop-filter,border-color] duration-500 ${
                    showHeaderSurface ? "bg-bg backdrop-blur-lg" : "bg-transparent"
                } ${showHeaderBorder ? "border-fg/10" : "border-transparent"}`}
            />

            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 sm:px-8 lg:px-12">
                {isHome ? (
                    <button
                        type="button"
                        className={`${brandClassName} hover:text-fg/80`}
                        onClick={() => {
                            setOpen(false);
                            animateScroll.scrollToTop({ duration: 1000, smooth: true });
                        }}
                    >
                        KBM
                    </button>
                ) : (
                    <RouterLink to="/" className={`${brandClassName} hover:text-[#F5EFEA]/80`}>
                        KBM
                    </RouterLink>
                )}

                {/* Navegación visible en desktop */}
                <nav className="hidden items-center gap-7 text-[0.68rem] uppercase tracking-[0.22em] text-fg/75 md:flex lg:gap-9">
                    {links.map((link) => (
                        <SectionLink
                            key={link.name}
                            to={link.href}
                            isHome={isHome}
                            className="relative cursor-pointer py-2 transition-colors duration-300 after:absolute after:bottom-0 after:left-0 after:h-px after:w-0 after:bg-accent after:transition-all after:duration-300 hover:text-fg hover:after:w-full"
                            activeClass="text-fg"
                        >
                            {link.name}
                        </SectionLink>
                    ))}
                </nav>

                {/* Botón menú mobile */}
                <button
                    type="button"
                    aria-label={open ? "Cerrar menú" : "Abrir menú"}
                    aria-expanded={open}
                    aria-controls="mobile-menu"
                    className="relative z-10 text-fg/85 transition-colors duration-300 hover:text-accent md:hidden"
                    onClick={() => setOpen(!open)}
                >
                    {open ? <X size={28} /> : <Menu size={28} />}
                </button>
            </div>

            {/* Menú mobile a pantalla completa */}
            <AnimatePresence>
                {open && (
                    <motion.div
                        id="mobile-menu"
                        key="mobile-menu"
                        initial={prefersReducedMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
                        animate={prefersReducedMotion ? { opacity: 1 } : { clipPath: "inset(0 0 0% 0)" }}
                        exit={prefersReducedMotion ? { opacity: 0 } : { clipPath: "inset(0 0 100% 0)" }}
                        transition={{ duration: 0.8, ease: EASE }}
                        className="fixed inset-0 flex h-dvh w-full flex-col justify-between bg-bg px-6 pb-6 pt-16 md:hidden"
                    >
                        <nav className="flex flex-col text-fg/85">
                            {links.map((link, index) => (
                                <motion.div
                                    key={link.name}
                                    initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: 12, transition: { duration: 0.25 } }}
                                    transition={{ duration: 0.6, delay: 0.35 + index * 0.08, ease: "easeOut" }}
                                    className="border-b border-fg/15"
                                >
                                    <SectionLink
                                        to={link.href}
                                        isHome={isHome}
                                        duration={1500}
                                        onClick={() => setOpen(false)}
                                        className="flex cursor-pointer items-baseline gap-5 pt-5 pb-1 font-primary text-xl transition-colors duration-300 hover:text-fg"
                                        activeClass="text-accent"
                                    >
                                        {link.name}
                                    </SectionLink>
                                </motion.div>
                            ))}
                        </nav>

                        <motion.p
                            initial={prefersReducedMotion ? false : { opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0, transition: { duration: 0.2 } }}
                            transition={{ duration: 0.6, delay: 0.8 }}
                            className="text-xxs uppercase tracking-[0.3em] text-fg/60 text-center"
                        >
                            Karen Mari · Full Stack Developer
                        </motion.p>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}
