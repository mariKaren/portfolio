import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";

interface ProjectCardProps {
    slug: string;
    number: string;
    title: string;
    category: string;
    summary: string;
    image?: string;
    technologies: string[];
    githubUrl?: string;
    demoUrl?: string;
    inactiveNotice?: string;
    isProfessional?: boolean;
    reverse?:boolean
}

export function ProjectCard({
    slug,
    number,
    title,
    category,
    summary,
    image,
    technologies,
    githubUrl,
    demoUrl,
    inactiveNotice,
    isProfessional = false,
    reverse = false,
}: ProjectCardProps) {
    const prefersReducedMotion = useReducedMotion();

    return (
        <motion.div
        id={slug}
        className="group mx-auto overflow-hidden border-b border-fg/15 py-10 first:border-t md:py-14 lg:py-16"
        initial={prefersReducedMotion ? false : { opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        viewport={{ once: true, amount: 0.3 }}
        >
            <div className={`grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20 ${reverse ? "lg:[&>*:first-child]:order-2" : ""}`}>
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-fg/15 bg-surface">
                    {image ? (
                        <img src={image} alt={title} loading="lazy" className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]" />
                    ) : (
                        <div className="flex h-full flex-col justify-between p-6 text-fg/60">
                            <span className="text-xs uppercase tracking-[0.3em]">Private case study</span>
                            <span className="font-primary text-5xl text-fg/20">{number}</span>
                        </div>
                    )}
                </div>

                <div>
                    <p className="text-xxs sm:text-xs uppercase tracking-[0.25em] text-accent">{category}</p>
                    <h3 className="heading-item mt-4">{title}</h3>
                    <p className="body-copy mt-5 max-w-xl text-fg/75">{summary}</p>
                    <p className="mt-5 text-xxs sm:text-xs uppercase tracking-[0.18em] text-fg/60 leading-5 md:leading-normal">{technologies.join(" · ")}</p>
                    {inactiveNotice && (
                        <p className="mt-4 inline-flex items-center gap-2 text-xs text-fg/70">
                            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
                            {inactiveNotice}
                        </p>
                    )}

                    {/* Todos los enlaces comparten altura (border-b + pb-2) para que queden alineados.
                        En mobile van alineados a la izquierda para que al saltar de línea no queden desparejos */}
                    <div className="mt-8 lg:mt-10 flex flex-wrap items-center justify-start sm:justify-end gap-x-8 gap-y-4">
                        <Link to={`/projects/${slug}`} className="inline-flex items-center gap-2 border-b border-accent/70 pb-2 text-xs uppercase leading-none tracking-[0.2em] text-fg transition-colors hover:text-accent">
                            Ver detalle <ArrowUpRight size={16} />
                        </Link>
                        {demoUrl && (
                            <a href={demoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-transparent pb-2 text-xs uppercase leading-none tracking-[0.2em] text-fg/70 transition-colors hover:border-fg/35 hover:text-fg">
                                Ver sitio <ExternalLink size={16} />
                            </a>
                        )}
                        {githubUrl && !isProfessional && (
                            <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border-b border-transparent pb-2 text-xs uppercase leading-none tracking-[0.2em] text-fg/70 transition-colors hover:border-fg/35 hover:text-fg">
                                Código <Code2 size={16} />
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </motion.div>
    );
}