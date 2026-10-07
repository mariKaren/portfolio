import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "framer-motion";
import { SiInertia, SiLaravel, SiPhp, SiReact, SiSupabase } from "react-icons/si";
import { TbApi } from "react-icons/tb";
import { SectionBase } from "../ui/SectionBase";

// Orden cronológico inverso: la experiencia actual va primero
const experiences = [
  {
    period: "MARZO — ACTUALIDAD",
    role: "Desarrolladora Full Stack",
    company: "beon.Worldwide",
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
    period: "NOVIEMBRE 2025 — MARZO 2026",
    role: "Desarrolladora Full Stack",
    company: "EBIS Business Techschool",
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

export default function Experience() {
  const prefersReducedMotion = useReducedMotion();

  // Avance del scroll sobre la línea de tiempo: 0 cuando su inicio llega al 60% de la pantalla, 1 cuando llega el final
  const timelineRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: timelineRef, offset: ["start 60%", "end 60%"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.4 });
  const dotTop = useTransform(progress, (value) => `${value * 100}%`);

  return (
    <SectionBase id="experience" tone="light" number="02" label="Experiencia">

        {/* Línea de tiempo: la línea vertical cae en el centro del gap (11rem + 4rem / 2 = 13rem) */}
        <div ref={timelineRef} className="relative">
          <div className="absolute bottom-0 left-[13rem] top-2 hidden w-px bg-fg/15 md:block">
            {/* Tramo recorrido y punto que late: bajan con el scroll */}
            <motion.div style={{ scaleY: progress }} className="absolute inset-0 origin-top bg-accent/60" />
            <motion.span style={{ top: dotTop }} className="absolute left-1/2 flex h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2">
              {!prefersReducedMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
              )}
              <span className="relative inline-flex h-full w-full rounded-full bg-accent" />
            </motion.span>
          </div>

          <div className="space-y-16 md:space-y-24">
            {experiences.map((experience, index) => (
              <motion.article
                key={experience.company}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: index * 0.12, ease: "easeOut" }}
                viewport={{ once: true, amount: 0.2 }}
                className="relative grid gap-6 md:grid-cols-[11rem_1fr] md:gap-x-16"
              >
                {/* Punto fijo sobre la línea; la experiencia actual va rellena */}
                <span className={`absolute left-[12.75rem] top-[0.35rem] hidden h-2 w-2 rounded-full md:block ${experience.current ? "bg-accent" : "border border-fg/45 bg-bg"}`} />

                <p className="flex flex-row flex-wrap gap-x-2 gap-y-1 text-xs font-semibold uppercase tracking-[0.14em] text-accent md:flex-col">
                  {experience.period.split(" — ").map((part, partIndex) => (
                    <span key={part}>{partIndex > 0 && "— "}{part}</span>
                  ))}
                </p>

                <div className="border-t border-fg/15 pt-6 md:border-t-0 md:pt-0">
                  <div className="flex flex-col gap-5 lg:grid lg:grid-cols-[1fr_16rem] lg:items-center lg:gap-16">
                    <div>
                      <h3 className="heading-item">
                        {experience.role}
                      </h3>
                      <p className="mt-2 text-lg text-fg/85">{experience.company}</p>
                    </div>

                    {/* Mobile y tablet: cajitas con el nombre */}
                    <ul className="flex flex-wrap gap-2 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-fg/85 lg:hidden">
                      {experience.technologies.map(({ name }) => (
                        <li key={name} className="border border-fg/25 px-3 py-1.5">
                          {name}
                        </li>
                      ))}
                    </ul>

                    {/* Desktop: iconos centrados*/}
                    <ul className="hidden items-center justify-center gap-5 pl-8 text-fg/80 lg:flex">
                      {experience.technologies.map(({ name, icon: Icon }) => (
                        <li key={name} className="group/tech relative">
                          <Icon
                            aria-hidden="true"
                            className="h-7 w-7 transition duration-300 group-hover/tech:-translate-y-0.5 group-hover/tech:text-accent"
                          />
                          <span className="sr-only">{name}</span>
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-accent opacity-0 transition-opacity duration-300 group-hover/tech:opacity-100"
                          >
                            {name}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Descripción a la izquierda, foco a la derecha */}
                  <div className="mt-5 md:mt-8 grid gap-5 lg:grid-cols-[1fr_16rem] lg:gap-16">
                    <p className="body-copy max-w-3xl text-fg/90">
                      {experience.description}
                    </p>

                    <ul className="space-y-3 text-[0.95rem] leading-6 text-fg/85 lg:border-l lg:border-fg/15 lg:pl-8">
                      {experience.details.map((detail) => (
                        <li key={detail} className="flex items-start gap-3">
                          <span className="mt-[0.6rem] h-1 w-1 shrink-0 bg-accent" />
                          {detail}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
    </SectionBase>
  );
}
