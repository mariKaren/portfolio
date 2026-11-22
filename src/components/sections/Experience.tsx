import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import type { IconType } from "react-icons";
import { SiInertia, SiLaravel, SiPhp, SiReact, SiSupabase } from "react-icons/si";
import { TbApi } from "react-icons/tb";
import { SectionBase } from "../ui/SectionBase";
import { useMediaQuery } from "../../hooks/useMediaQuery";

interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  mark: string; // versión corta del nombre
  technologies: { name: string; icon: IconType }[];
  description: string;
  details: string[];
  current: boolean;
}


const experiences: ExperienceItem[] = [
  {
    period: "Marzo — Actualidad",
    role: "Desarrolladora Full Stack",
    company: "beon.Worldwide",
    mark: "beon.",
    technologies: [
      { name: "React", icon: SiReact },
      { name: "Supabase", icon: SiSupabase },
      { name: "Laravel", icon: SiLaravel },
      { name: "APIs", icon: TbApi },
    ],
    description:
      "Desarrollo de productos y herramientas digitales para necesidades reales de distintos proyectos y equipos. Trabajo entre la construcción de interfaces, la arquitectura de datos y la integración de servicios.",
    details: ["Proyectos desde cero", "Paneles de gestión", "Mantenimiento y refactorización"],
    current: true,
  },
  {
    period: "Noviembre 2025 — Marzo 2026",
    role: "Desarrolladora Full Stack",
    company: "EBIS Business Techschool",
    mark: "EBIS",
    technologies: [
      { name: "PHP", icon: SiPhp },
      { name: "React", icon: SiReact },
      { name: "Inertia", icon: SiInertia },
    ],
    description:
      "Actualización de la web y desarrollo de nuevas herramientas sobre una aplicación construida íntegramente con PHP. Participé en la incorporación de Inertia para llevar el frontend hacia React, manteniendo la conexión con la lógica existente del backend.",
    details: ["Actualización de la plataforma", "Editor de PDF", "Nuevas herramientas internas"],
    current: false,
  },
];

// Separación entre el borde superior de cada tarjeta apilada (deja ver la anterior)
const STACK_STEP_REM = 1.75;

interface ExperienceCardProps {
  experience: ExperienceItem;
  index: number;
  total: number;
  progress: MotionValue<number>;
  animate: boolean;
  stacked: boolean; // desktop: las tarjetas se apilan, así que la de abajo se achica y oscurece
}

function ExperienceCard({ experience, index, total, progress, animate, stacked }: ExperienceCardProps) {
  // Desde que la tarjeta llega arriba hasta el final de la pila se achica y oscurece un poco,
  // así la siguiente se lee encima. La última no cambia.
  const start = index / total;
  const scale = useTransform(progress, [start, 1], [1, 1 - (total - 1 - index) * 0.05]);
  const shade = useTransform(progress, [start, 1], [0, (total - 1 - index) * 0.35]);
  const isLast = index === total - 1;

  return (
    <div
      className={`md:sticky ${isLast ? "" : "md:mb-[30vh]"}`}
      style={{ top: `calc(var(--header-height) + 2rem + ${index * STACK_STEP_REM}rem)` }}
    >
      <motion.article
        initial={animate ? { opacity: 0, y: 32 } : false}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        viewport={{ once: true, amount: 0.15 }}
        style={stacked ? { scale } : undefined}
        className={`${experience.current ? "tone-wine" : "tone-dark"} relative origin-top overflow-hidden px-6 py-8 shadow-[0_-24px_60px_-36px_rgba(26,21,21,0.55)] sm:px-10 sm:py-10 md:min-h-[min(34rem,calc(100svh-var(--header-height)-6rem))] lg:px-14 lg:py-12`}
      >
        {/* Nombre de la empresa como marca de agua */}
        <span
          aria-hidden="true"
          className="text-outline pointer-events-none absolute -bottom-[0.18em] right-4 select-none whitespace-nowrap font-display text-[clamp(6rem,18vw,15rem)] uppercase leading-none opacity-15"
        >
          {experience.mark}
        </span>

        <div className="relative flex h-full flex-col gap-8 md:gap-10">
          <header className="flex flex-wrap items-center justify-between gap-4 text-xs font-semibold uppercase tracking-[0.2em]">
            <span className="text-accent">{experience.period}</span>
            <span className="flex items-center gap-3 text-fg/60">
              {experience.current && (
                <span className="flex items-center gap-2 text-fg">
                  <span className="relative flex h-2 w-2">
                    {animate && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />}
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
                  </span>
                  Actual
                </span>
              )}
              <span>
                {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            </span>
          </header>

          <div>
            <h3 className="heading-item">{experience.role}</h3>
            <p className="mt-2 text-lg text-fg/85 md:text-xl">{experience.company}</p>
          </div>

          <div className="grid gap-8 lg:grid-cols-[1fr_16rem] lg:gap-16">
            <p className="body-copy max-w-2xl text-fg/90">{experience.description}</p>

            <ul className="space-y-3 text-[0.95rem] leading-6 text-fg/85 lg:border-l lg:border-fg/15 lg:pl-8">
              {experience.details.map((detail) => (
                <li key={detail} className="flex items-start gap-3">
                  <span className="mt-[0.6rem] h-1 w-1 shrink-0 bg-accent" />
                  {detail}
                </li>
              ))}
            </ul>
          </div>

          <ul className="flex flex-wrap gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-fg/85 md:mt-auto">
            {experience.technologies.map(({ name, icon: Icon }) => (
              <li key={name} className="flex items-center gap-2 border border-fg/25 px-3 py-1.5">
                <Icon aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
                {name}
              </li>
            ))}
          </ul>
        </div>

        {/* Sombra que oscurece la tarjeta cuando otra se apila encima */}
        {stacked && <motion.div aria-hidden="true" style={{ opacity: shade }} className="pointer-events-none absolute inset-0 bg-[#0d0a0a]" />}
      </motion.article>
    </div>
  );
}

export default function Experience() {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  // Avance del scroll sobre toda la pila: 0 cuando arranca, 1 cuando termina
  const stackRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: stackRef, offset: ["start start", "end end"] });

  return (
    <SectionBase id="experience" tone="light" number="02" label="Experiencia">
      <div ref={stackRef} className="relative space-y-6 md:space-y-0">
        {experiences.map((experience, index) => (
          <ExperienceCard
            key={experience.company}
            experience={experience}
            index={index}
            total={experiences.length}
            progress={scrollYProgress}
            animate={!prefersReducedMotion}
            stacked={isDesktop && !prefersReducedMotion}
          />
        ))}
      </div>
    </SectionBase>
  );
}
