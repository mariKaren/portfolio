import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { SectionBase } from "../ui/SectionBase";
import { getDomeOffset } from "../../constants/dome";

const LEAD = "La lógica que no se ve y el detalle que sí.";

// Palabra que sube desde una máscara según el avance del scroll (el padding inferior deja ver los descendentes)
function RevealWord({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const y = useTransform(progress, range, ["110%", "0%"]);

  return (
    <span className="-mb-[0.15em] inline-block overflow-hidden pb-[0.15em] align-top">
      <motion.span style={{ y }} className="inline-block">
        {word}
      </motion.span>
    </span>
  );
}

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

  // La frase se revela palabra por palabra mientras la cúpula se aplana
  const { scrollYProgress: leadProgress } = useScroll({ target: sectionRef, offset: ["start 80%", "start 15%"] });
  const words = LEAD.split(" ");

  const fadeUp = (delay: number) => ({
    initial: prefersReducedMotion ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.8, delay, ease: "easeOut" as const },
    viewport: { once: true, amount: 0.25 },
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
        {/* Frase corta y protagonista: más grande que el heading-lead del resto de las secciones */}
        <p className="font-primary text-5xl leading-[1.02] text-fg md:text-6xl lg:text-7xl xl:text-[5.5rem]">
          {prefersReducedMotion
            ? LEAD
            : words.map((word, index) => {
                const start = (index / words.length) * 0.7;
                return (
                  <span key={index}>
                    <RevealWord word={word} progress={leadProgress} range={[start, start + 0.3]} />
                    {index < words.length - 1 && " "}
                  </span>
                );
              })}
        </p>

        <motion.div {...fadeUp(0.2)} className="flex flex-col justify-center gap-6">
          <p className="body-copy text-fg/85 xl:max-w-lg">
            Mi pasión por el código nace de las matemáticas y la resolución de problemas. Como desarrolladora Full Stack en beon.Worldwide, combino una lógica backend sólida en Laravel con el cuidado por la estética y el rendimiento en el frontend con React.
          </p>
          <p className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-fg/70">
            <span aria-hidden="true" className="h-px w-6 bg-accent" />
            Máster en Full Stack Development
          </p>
        </motion.div>
      </div>
    </SectionBase>
  );
}
