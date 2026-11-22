import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { SectionBase } from "../ui/SectionBase";
import { getDomeOffset } from "../../constants/dome";

const highlights = [
  { number: "01", title: "Interfaz", technologies: "React · TypeScript" },
  { number: "02", title: "Lógica", technologies: "Laravel · APIs" },
  { number: "03", title: "Datos", technologies: "Supabase · MySQL" },
];

export default function About() {
  const prefersReducedMotion = useReducedMotion();

  // Sube sobre el hero como cúpula: la curva se aplana a medida que la sección llega arriba
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollY } = useScroll();
  const domeRadius = useTransform(scrollY, () => {
    const section = sectionRef.current;
    if (!section) return "0px";
    const offset = getDomeOffset(section.getBoundingClientRect().top, window.innerWidth, window.innerHeight);
    return `50% ${offset}px`;
  });

  return (
    <SectionBase
      ref={sectionRef}
      id="about"
      tone="wine"
      number="01"
      label="Sobre mí"
      style={{ borderTopLeftRadius: domeRadius, borderTopRightRadius: domeRadius }}
      className="z-10 shadow-[inset_0_1px_0_rgba(201,165,122,0.35)] flex md:min-h-[min(calc(100svh-var(--header-height)),60rem)] flex-col justify-center"
      background={
        <div className="absolute right-0 top-0 h-full w-1/3 bg-[radial-gradient(circle_at_center,rgba(101,35,43,0.1),transparent_65%)]" />
      }
    >

        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr] lg:gap-24">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.25 }}
          >
            <p className="heading-lead xl:max-w-3xl ">
              Apasionada por la lógica detrás de cada desarrollo y el detalle en cada píxel.
            </p>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
            viewport={{ once: true, amount: 0.25 }}
            className="flex flex-col justify-end"
          >
            <p className="body-copy xl:max-w-lg text-fg/85 lg:text-center">
              Mi pasión por el código nace de las matemáticas y la resolución de problemas. Como desarrolladora Full Stack en beon.Worldwide, combino una lógica backend sólida en Laravel con el cuidado por la estética y el rendimiento en el frontend con React.
            </p>

        
          </motion.div>
        </div>

        <div className="mt-14 md:mt-16 lg:mt-20 grid grid-cols-1 gap-6 border-t border-fg/15 pt-5 lg:grid-cols-3 lg:gap-12">
          <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          viewport={{ once: true, amount: 0.25 }}
          className="flex items-center"
          >
            <span className="text-xs tracking-[0.18em] text-fg/70">
              Máster en Full Stack Development
            </span>
          </motion.div>

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            whileInView={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            viewport={{ once: true, amount: 0.25 }}
            className="lg:col-span-2"
          >
            <ul className="flex flex-wrap justify-start gap-2 text-left text-xxs uppercase tracking-[0.16em] text-fg/75 lg:justify-end">
              <li
                    className="border-b border-fg/20 px-3 py-2 transition-colors hover:border-accent/60 hover:text-fg"
                  >
                    Stack principal
                  </li>
              {highlights.map((highlight) => (
                <li
                  key={highlight.number}
                  className="border border-fg/20 px-3 py-2 transition-colors hover:border-accent/60 hover:text-fg"
                >
                  {highlight.technologies}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
    </SectionBase>
  );
}
