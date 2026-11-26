import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "framer-motion";
import { ArrowDown, ArrowUpRight, Code2, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { Link as ScrollLink } from "react-scroll";
import { projects, type Project } from "../../constants/projects";
import { HEADER_HEIGHT } from "../../constants/layout";
import { chipProgress, createCircuit, totalScrollWeight } from "../circuit/circuitBoard";

/*
  Proyectos como circuito eléctrico: la sección queda fija en pantalla y el scroll energiza una pista que
  recorre una placa en perspectiva. Cada proyecto es un chip; cuando le llega la corriente, su tarjeta
  aparece al costado (fuera del canvas, para que el texto se lea nítido). Al final está el conector de contacto.
*/

const SCROLL_WEIGHT = totalScrollWeight(projects.length); // tramos de scroll (el primero es más corto)
const SCROLL_PER_STOP_VH = 90;

const linkClassName = "inline-flex items-center gap-2 border-b pb-2 text-xs uppercase leading-none tracking-[0.2em] transition-colors";

function ProjectContent({ project, compact = false }: { project: Project; compact?: boolean }) {
  return (
    <>
      <Link to={`/projects/${project.slug}`} className="group block" aria-label={`Ver detalle de ${project.title}`}>
        <div className={`relative overflow-hidden border border-fg/15 bg-surface ${compact ? "aspect-[16/7]" : "aspect-[16/10]"}`}>
          {project.image ? (
            <img src={project.image} alt="" className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.04]" />
          ) : (
            <div className="flex h-full items-end p-6">
              <span className="font-primary text-5xl text-fg/20">{project.number}</span>
            </div>
          )}
          <span className="absolute left-3 top-3 bg-bg/85 px-2.5 py-1 text-xxs uppercase tracking-[0.2em] text-fg/85">
            {project.isProfessional ? "Profesional" : "Personal"}
          </span>
        </div>
      </Link>

      <p className={`${compact ? "mt-3" : "mt-5"} text-xxs uppercase tracking-[0.25em] text-accent sm:text-xs`}>{project.category}</p>
      <h3 className="mt-2 font-primary text-2xl leading-tight text-fg md:text-3xl">{project.title}</h3>
      <p className={`mt-2 text-sm leading-6 text-fg/75 md:text-base md:leading-7 ${compact ? "line-clamp-2" : "line-clamp-3"}`}>{project.summary}</p>
      {!compact && <p className="mt-3 line-clamp-2 text-xxs uppercase leading-5 tracking-[0.18em] text-fg/55">{project.technologies.join(" · ")}</p>}

      {project.inactiveNotice && !compact && (
        <p className="mt-3 inline-flex items-center gap-2 text-xs text-fg/70">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600" />
          {project.inactiveNotice}
        </p>
      )}

      <div className={`${compact ? "mt-3" : "mt-5"} flex flex-wrap items-center gap-x-7 gap-y-3`}>
        <Link to={`/projects/${project.slug}`} className={`${linkClassName} border-accent/70 text-fg hover:text-accent`}>
          Ver detalle <ArrowUpRight size={16} />
        </Link>
        {project.demoUrl && (
          <a href={project.demoUrl} target="_blank" rel="noopener noreferrer" className={`${linkClassName} border-transparent text-fg/70 hover:border-fg/35 hover:text-fg`}>
            Ver sitio <ExternalLink size={16} />
          </a>
        )}
        {project.githubUrl && !project.isProfessional && (
          <a href={project.githubUrl} target="_blank" rel="noopener noreferrer" className={`${linkClassName} border-transparent text-fg/70 hover:border-fg/35 hover:text-fg`}>
            Código <Code2 size={16} />
          </a>
        )}
      </div>
    </>
  );
}

function ContactContent() {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="text-xs uppercase tracking-[0.3em] text-accent">Fin del circuito</p>
      <ScrollLink
        to="contact"
        smooth
        duration={900}
        offset={-HEADER_HEIGHT}
        className="inline-flex w-fit cursor-pointer items-center gap-2 border-b border-accent/70 pb-2 text-sm font-semibold uppercase leading-none tracking-[0.2em] text-fg transition-colors hover:text-accent md:text-base"
      >
        Hablemos <ArrowDown size={18} />
      </ScrollLink>
    </div>
  );
}

function SectionLabel() {
  return (
    <h2 className="flex items-center gap-5 text-xs font-semibold uppercase tracking-[0.3em] text-fg/85">
      <span aria-hidden="true" className="text-accent">03</span>
      <span aria-hidden="true" className="h-px w-16 bg-fg/25" />
      <span>Proyectos</span>
    </h2>
  );
}

// Grilla simple para quien prefiere reducir el movimiento
function ProjectList() {
  return (
    <section id="projects" className="tone-dark px-6 py-20 sm:px-8 md:py-24 lg:px-12 lg:py-32">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14">
          <SectionLabel />
        </div>
        <div className="grid gap-12 md:grid-cols-2">
          {projects.map((project) => (
            <article key={project.slug} id={project.slug} className="border border-fg/15 bg-surface p-5">
              <ProjectContent project={project} />
            </article>
          ))}
        </div>
        <div className="mt-20">
          <ContactContent />
        </div>
      </div>
    </section>
  );
}

export default function Projects() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(0);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ["start start", "end end"] });

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas || prefersReducedMotion) return;

    const circuit = createCircuit({
      canvas,
      count: projects.length,
      reducedMotion: false,
      onActive: setActive,
      getTarget: () => {
        const rect = section.getBoundingClientRect();
        return Math.min(Math.max(-rect.top / (rect.height - window.innerHeight), 0), 1);
      },
    });

    // Solo anima mientras la sección está en pantalla
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? circuit.start() : circuit.stop()));
    observer.observe(section);

    return () => {
      observer.disconnect();
      circuit.dispose();
    };
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) return <ProjectList />;

  const onContact = active >= projects.length;
  const project = projects[Math.min(active, projects.length - 1)];

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="tone-dark relative"
      style={{ height: `calc(100vh + ${SCROLL_WEIGHT * SCROLL_PER_STOP_VH}vh)` }}
    >
      {/* Anclas en el punto del scroll donde cada chip se enciende (para volver desde la página de un proyecto) */}
      {projects.map((item, index) => (
        <span
          key={item.slug}
          id={item.slug}
          aria-hidden="true"
          className="absolute left-0 h-px w-px"
          style={{ top: `calc((100% - 100vh) * ${chipProgress(index, projects.length) + 0.15 / SCROLL_WEIGHT})` }}
        />
      ))}

      <div className="sticky top-0 h-screen overflow-hidden">
        <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_35%_60%,rgba(122,31,46,0.3),transparent_65%)]" />
        <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0 h-full w-full" />
        {/* Niebla arriba: la placa se pierde en el fondo */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-2/5 bg-gradient-to-b from-bg via-bg/70 to-transparent" />

        <div className="pointer-events-none absolute inset-x-0 top-[calc(var(--header-height)+1.5rem)] px-6 sm:px-8 lg:px-12">
          <div className="mx-auto max-w-7xl">
            <SectionLabel />
          </div>
        </div>

        {/* Tarjeta del proyecto con corriente: a la derecha en desktop, abajo en mobile */}
        {/* Fundido cruzado: la tarjeta nueva entra mientras la anterior sale, las dos en la misma celda de la grilla.
            (Con mode="wait", al pasar rápido por varios proyectos la cola de salidas podía trabarse.) */}
        <div className="absolute inset-x-4 bottom-20 grid sm:inset-x-8 lg:inset-x-auto lg:bottom-auto lg:right-[max(3rem,calc((100vw-80rem)/2+3rem))] lg:top-1/2 lg:w-[min(30rem,34vw)] lg:-translate-y-1/2">
          <AnimatePresence initial={false}>
            <motion.div
              key={onContact ? "contact" : project.slug}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              // Al final, una tarjeta chica solo con "Fin del circuito" y el link
              className={`col-start-1 row-start-1 self-end border border-fg/15 bg-surface shadow-[0_30px_80px_-40px_rgba(0,0,0,0.9)] lg:self-center ${
                onContact ? "w-fit px-6 py-5 sm:px-7 sm:py-6" : "p-4 sm:p-5"
              }`}
            >
              {onContact ? (
                <ContactContent />
              ) : (
                <>
                  <div className="hidden lg:block">
                    <ProjectContent project={project} />
                  </div>
                  <div className="lg:hidden">
                    <ProjectContent project={project} compact />
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progreso */}
        <div className="pointer-events-none absolute inset-x-0 bottom-6 px-6 sm:px-8 lg:px-12">
          <p className={`mx-auto hidden max-w-7xl text-right text-xxs uppercase tracking-[0.3em] text-fg/50 transition-opacity duration-300 sm:block ${onContact ? "opacity-0" : ""}`}>Scroll para avanzar</p>
          <div className="mx-auto mt-3 h-px max-w-7xl bg-fg/15">
            <motion.div style={{ scaleX: scrollYProgress }} className="h-full origin-left bg-accent" />
          </div>
        </div>

        {/* Para lectores de pantalla y teclado: todos los proyectos accesibles sin depender del scroll */}
        <ul className="sr-only">
          {projects.map((item) => (
            <li key={item.slug}>
              <Link to={`/projects/${item.slug}`}>{item.title}: {item.summary}</Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
