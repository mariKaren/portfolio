import { motion, useReducedMotion } from "framer-motion";
import { technologies } from "../../constants/technologies";
import { SectionBase } from "../ui/SectionBase";

export default function Technology() {
  const prefersReducedMotion = useReducedMotion();

  return (
    <SectionBase id="technology" tone="light" number="04" label="Herramientas">

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: true, amount: 0.25 }}
          className="grid grid-cols-2 border-l border-t border-fg/15 sm:grid-cols-4 lg:grid-cols-8"
        >
          {/* Cuadrícula de celdas con bordes compartidos: ocupa todo el ancho en cualquier pantalla */}
          {technologies.map(({ name, icon: Icon }) => (
            <div
              key={name}
              className="group flex aspect-square flex-col items-center justify-center gap-4 border-b border-r border-fg/15 text-fg transition-colors duration-300 hover:bg-fg/5"
            >
              <Icon className="h-11 w-11 transition-colors duration-300 group-hover:text-accent" />
              <span className="text-center text-sm font-medium">{name}</span>
            </div>
          ))}
        </motion.div>
    </SectionBase>
  );
}
