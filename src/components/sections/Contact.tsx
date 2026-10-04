import { ArrowUpRight, Download, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { SectionBase } from "../ui/SectionBase";

interface ContactLink {
    label: string;
    value: string;
    href: string;
    icon: ReactNode;
    external?: boolean;
    download?: boolean;
}

const contactLinks: ContactLink[] = [
    { label: "Email", value: "karenbmari@gmail.com", href: "mailto:karenbmari@gmail.com", icon: <Mail size={20} /> },
    { label: "LinkedIn", value: "in/karen-mari", href: "https://www.linkedin.com/in/karen-mari/", icon: <FaLinkedin size={20} />, external: true },
    { label: "GitHub", value: "mariKaren", href: "https://github.com/mariKaren", icon: <FaGithub size={20} />, external: true },
    { label: "CV", value: "Descargar PDF", href: "/cv/Mari_Karen.pdf", icon: <Download size={20} />, download: true },
];

export default function Contact() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <SectionBase
            id="contact"
            tone="wine"
            number="05"
            label="Contacto"
            // Junto con el footer ocupa la pantalla (tope 60rem) con el contenido centrado
            className="flex flex-col justify-center md:min-h-[min(calc(100svh-var(--header-height)-var(--footer-height)),60rem)]"
        >
                <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-24">
                    {/* Título e invitación */}
                    <motion.div
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, ease: "easeOut" }}
                        viewport={{ once: true, amount: 0.25 }}
                        className="flex flex-col justify-center"
                    >
                        <p className="heading-lead">
                            ¿Hablamos de lo que podemos <span className="italic text-accent">construir</span>?
                        </p>
                    </motion.div>

                    {/* Vías de contacto */}
                    <motion.ul
                        initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8, delay: 0.15, ease: "easeOut" }}
                        viewport={{ once: true, amount: 0.25 }}
                        className="self-end border-t border-fg/15"
                    >
                        {contactLinks.map((link) => (
                            <li key={link.label} className="border-b border-fg/15">
                                <a
                                    href={link.href}
                                    target={link.external ? "_blank" : undefined}
                                    rel={link.external ? "noopener noreferrer" : undefined}
                                    download={link.download || undefined}
                                    className="group flex items-center gap-5 py-5 transition-colors hover:text-accent"
                                >
                                    <span className="text-fg/70 transition-colors group-hover:text-accent">{link.icon}</span>
                                    <span className="w-20 text-xs font-semibold uppercase tracking-[0.2em] text-fg/70">{link.label}</span>
                                    <span className="flex-1 truncate text-base md:text-lg">{link.value}</span>
                                    <ArrowUpRight size={18} className="shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" />
                                </a>
                            </li>
                        ))}
                    </motion.ul>
                </div>
        </SectionBase>
    );
}
