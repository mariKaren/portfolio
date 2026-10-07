import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, X } from "lucide-react";
import { FaGithub } from "react-icons/fa";
import { projects } from "../constants/projects";
import NotFoundPage from "./NotFoundPage";

const backLinkClassName = "inline-flex items-center gap-1.5 text-xxs uppercase tracking-[0.22em] text-fg/60 transition hover:text-fg";

export default function ProjectDetailPage() {
    const { slug } = useParams();
    const project = projects.find((item) => item.slug === slug);
    const galleryImages = project?.gallery && project.gallery.length > 0
        ? project.gallery
        : project?.image
        ? [project.image]
        : [];
    const hasMultipleImages = galleryImages.length > 1;
    const prefersReducedMotion = useReducedMotion();

    // Entrada escalonada al abrir el proyecto
    const reveal = (delay: number) => ({
        initial: prefersReducedMotion ? false : { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: 0.6, delay, ease: "easeOut" as const },
    });

    // Imagen actual del carrusel (compartida con el visor ampliado) y si el visor está abierto
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const touchStartX = useRef<number | null>(null);

    const closeViewer = useCallback(() => setIsViewerOpen(false), []);
    const showPrevious = useCallback(() => {
        setCurrentIndex((index) => (index - 1 + galleryImages.length) % galleryImages.length);
    }, [galleryImages.length]);
    const showNext = useCallback(() => {
        setCurrentIndex((index) => (index + 1) % galleryImages.length);
    }, [galleryImages.length]);

    // Swipe en mobile: más de 40px horizontales cambia de imagen
    const handleTouchStart = (event: React.TouchEvent) => {
        touchStartX.current = event.touches[0].clientX;
    };
    const handleTouchEnd = (event: React.TouchEvent) => {
        if (touchStartX.current === null) return;
        const deltaX = event.changedTouches[0].clientX - touchStartX.current;
        if (deltaX > 40) showPrevious();
        if (deltaX < -40) showNext();
        touchStartX.current = null;
    };

    useEffect(() => {
        window.scrollTo({ top: 0, left: 0, behavior: "auto" });
        setCurrentIndex(0);
    }, [slug]);

    // Teclado en el visor: Esc cierra, flechas navegan. Bloquea el scroll mientras está abierto.
    useEffect(() => {
        if (!isViewerOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") closeViewer();
        if (event.key === "ArrowLeft") showPrevious();
        if (event.key === "ArrowRight") showNext();
        };

        document.body.style.overflow = "hidden";
        window.addEventListener("keydown", handleKeyDown);
        return () => {
        document.body.style.overflow = "";
        window.removeEventListener("keydown", handleKeyDown);
        };
    }, [isViewerOpen, closeViewer, showPrevious, showNext]);

    if (!project) {
        return <NotFoundPage />;
    }

    return (
        <main className="tone-light min-h-screen">
            <div className="tone-wine px-6 pb-16 sm:px-8 lg:px-12 lg:pb-20 py-20">
                <div className="mx-auto max-w-7xl">
                <Link to={{ pathname: '/', hash: `#${project.slug}` }} className={backLinkClassName}>
                    <ArrowLeft size={12} />
                    Volver
                </Link>
        
                {/* Cabecera: título y resumen a la izquierda, ficha del proyecto a la derecha */}
                <motion.header key={`${slug}-header`} {...reveal(0)} className="py-10 lg:py-12 grid gap-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-24">
                    <div>
                    <p className="text-xs uppercase tracking-[0.3em] text-accent">{project.number} · {project.category}</p>
                    <h1 className="heading-lead mt-6 md:mt-8">{project.title}</h1>
                    <p className="body-copy mt-6 max-w-2xl text-fg/75">{project.summary}</p>
                    </div>
        
                    <dl className="flex flex-col justify-end gap-6 text-sm">
                    <div className="border-t border-fg/15 pt-4">
                        <dt className="text-xxs uppercase tracking-[0.25em] text-fg/60">Rol</dt>
                        <dd className="mt-2 text-fg/85">{project.role}</dd>
                    </div>
        
                    <div className="border-t border-fg/15 pt-4">
                        <dt className="text-xxs uppercase tracking-[0.25em] text-fg/60">Stack</dt>
                        <dd className="mt-3 flex flex-wrap gap-2 text-xxs uppercase tracking-[0.16em] text-fg/75">
                        {project.technologies.map((tech) => (
                            <span key={tech} className="cursor-default border border-fg/20 px-3 py-2 transition-colors duration-300 hover:border-accent/60 hover:text-fg">{tech}</span>
                        ))}
                        </dd>
                    </div>
        
                    {(project.demoUrl || (project.githubUrl && !project.isProfessional) || project.isProfessional) && (
                        <div className="flex flex-col gap-3 border-t border-fg/15 pt-4">
                        {project.inactiveNotice && (
                            <span className="inline-flex items-center gap-2 text-xs text-fg/70">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                            {project.inactiveNotice}
                            </span>
                        )}
                        <div className="flex items-center justify-between gap-6">
                            {project.isProfessional && (
                                <span className="flex flex-col gap-1 text-xxs tracking-[0.2em] text-fg/60">
                                    <span>Proyecto profesional</span>
                                    <span>Código privado</span>
                                </span>
                            )}
                            {project.githubUrl && !project.isProfessional && (
                                <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-accent/70 pb-2 text-xs uppercase leading-none tracking-[0.2em] text-fg transition-colors hover:text-accent">
                                Código <FaGithub size={14} />
                                </a>
                            )}
                            {project.demoUrl && (
                                <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className="group/demo ml-auto inline-flex shrink-0 items-center gap-2 border border-fg bg-fg px-5 py-3 text-xs uppercase leading-none tracking-[0.25em] text-wine transition-colors duration-500 hover:border-accent hover:bg-transparent hover:text-fg">
                                Ver sitio <ExternalLink size={14} className="transition-transform duration-300 group-hover/demo:-translate-y-0.5 group-hover/demo:translate-x-0.5" />
                                </a>
                            )}
                        </div>
                        </div>
                    )}
                    </dl>
                </motion.header>
                </div>
            </div>

            <div className="px-6 pb-24 sm:px-8 lg:px-12">
                <div className="mx-auto max-w-7xl">       
                    {/* Galería: carrusel con flechas a los lados, limitado a max-w-4xl para que no domine la página */}
                    {galleryImages.length > 0 && (
                        <motion.section key={`${slug}-gallery`} {...reveal(0.15)} className="mx-auto mt-12 md:mt-16 max-w-4xl" aria-label={`Galería de ${project.title}`} aria-roledescription="carrusel">
                            <div
                                className="group relative overflow-hidden rounded-xl border border-fg/15 bg-surface"
                                onTouchStart={hasMultipleImages ? handleTouchStart : undefined}
                                onTouchEnd={hasMultipleImages ? handleTouchEnd : undefined}
                            >
                                {/* Pista con todas las imágenes; se desplaza según la imagen actual */}
                                <div
                                className="flex transition-transform duration-500 ease-out"
                                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
                                >
                                {galleryImages.map((image, index) => (
                                    <button
                                    key={`${project.slug}-slide-${index}`}
                                    type="button"
                                    onClick={() => setIsViewerOpen(true)}
                                    className="block w-full shrink-0 cursor-zoom-in"
                                    aria-label={`Ampliar imagen ${index + 1} de ${galleryImages.length}`}
                                    aria-hidden={index !== currentIndex}
                                    tabIndex={index === currentIndex ? 0 : -1}
                                    >
                                    <img
                                        src={image}
                                        alt={`${project.title} vista ${index + 1}`}
                                        loading={index === 0 ? "eager" : "lazy"}
                                        className="aspect-[16/9] w-full object-contain"
                                    />
                                    </button>
                                ))}
                                </div>
                
                                {hasMultipleImages && (
                                <>
                                    <button
                                    type="button"
                                    onClick={showPrevious}
                                    className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-fg/20 bg-bg/85 text-fg backdrop-blur-sm transition hover:border-accent sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                                    aria-label="Imagen anterior"
                                    >
                                    <ChevronLeft size={20} />
                                    </button>
                                    <button
                                    type="button"
                                    onClick={showNext}
                                    className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-fg/20 bg-bg/85 text-fg backdrop-blur-sm transition hover:border-accent sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                                    aria-label="Imagen siguiente"
                                    >
                                    <ChevronRight size={20} />
                                    </button>
                                </>
                                )}
                            </div>
        
                            {/* Indicadores de posición */}
                            {hasMultipleImages && (
                                <div className="mt-4 flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        {galleryImages.map((_, index) => (
                                            <button
                                                key={`${project.slug}-dot-${index}`}
                                                type="button"
                                                onClick={() => setCurrentIndex(index)}
                                                className={`h-1 rounded-full transition-all duration-300 ${index === currentIndex ? "w-8 bg-accent" : "w-4 bg-fg/25 hover:bg-fg/45"}`}
                                                aria-label={`Ir a la imagen ${index + 1}`}
                                                aria-current={index === currentIndex}
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xxs uppercase tracking-[0.3em] text-fg/70">
                                        {currentIndex + 1} / {galleryImages.length}
                                    </p>
                                </div>
                            )}
                
                            {project.galleryNotice && (
                                <p className="mt-4 text-xs italic text-fg/70">* {project.galleryNotice}</p>
                            )}
                            </motion.section>
                        )}

                    {/* Cuerpo: descripción a la izquierda, puntos clave fijos a la derecha */}
                    <motion.section key={`${slug}-body`} {...reveal(0.3)} className="mt-10 md:mt-16 grid gap-12 border-t border-fg/15 pt-12 lg:grid-cols-[1.3fr_0.7fr] lg:gap-24">
                        <div className="body-copy max-w-3xl space-y-6 text-fg/85">
                            {project.description}
                        </div>
            
                        <aside className="lg:sticky lg:top-28 lg:self-start">
                            <h2 className="text-xxs uppercase tracking-[0.25em] text-fg/60">Puntos clave</h2>
                            <ul className="mt-5 space-y-4 text-sm leading-7 text-fg/75">
                                {project.details.map((detail) => (
                                    <li key={detail} className="flex items-start gap-3">
                                        <span className="mt-3 h-1 w-1 shrink-0 bg-accent" />
                                        {detail}
                                    </li>
                                ))}
                            </ul>
                        </aside>
                    </motion.section>
                </div>
            </div>

            {/* Visor de imágenes */}
            {isViewerOpen && (
                <div
                className="fixed inset-0 z-[60] flex items-center justify-center bg-bg/95 p-4 backdrop-blur-sm sm:p-10"
                onClick={closeViewer}
                role="dialog"
                aria-modal="true"
                aria-label={`Imagen ${currentIndex + 1} de ${galleryImages.length}`}
                >
                    <button
                        type="button"
                        onClick={closeViewer}
                        className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-fg/20 bg-bg/85 text-fg transition hover:border-accent"
                        aria-label="Cerrar imagen ampliada"
                    >
                        <X size={18} />
                    </button>

                    {hasMultipleImages && (
                        <button
                        type="button"
                        onClick={(event) => { event.stopPropagation(); showPrevious(); }}
                        className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-fg/20 bg-bg/85 text-fg transition hover:border-accent sm:left-6"
                        aria-label="Imagen anterior"
                        >
                            <ChevronLeft size={22} />
                        </button>
                    )}

                    <img
                        src={galleryImages[currentIndex]}
                        alt={`${project.title} vista ${currentIndex + 1}`}
                        onClick={(event) => event.stopPropagation()}
                        className="max-h-[85vh] w-auto max-w-full rounded-2xl border border-fg/15 object-contain shadow-2xl"
                    />

                    {hasMultipleImages && (
                        <>
                            <button
                                type="button"
                                onClick={(event) => { event.stopPropagation(); showNext(); }}
                                className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-fg/20 bg-bg/85 text-fg transition hover:border-accent sm:right-6"
                                aria-label="Imagen siguiente"
                            >
                                <ChevronRight size={22} />
                            </button>

                            <p className="absolute bottom-5 left-1/2 -translate-x-1/2 text-xs uppercase tracking-[0.3em] text-fg/70">
                                {currentIndex + 1} / {galleryImages.length}
                            </p>
                        </>
                    )}
                </div>
            )}
        </main>
    );
}
