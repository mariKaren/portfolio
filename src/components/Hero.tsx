import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Download } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa";
import { Link as ScrollLink } from "react-scroll";

import FlowingLines from "./ui/FlowingLines";

export default function Hero() {
    const prefersReducedMotion = useReducedMotion();

    return (
        <section
            id="hero"
            className="relative min-h-screen overflow-hidden bg-[#060606c3] px-6 text-white sm:px-8 lg:px-12"
        >
            {/* Background */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(147,51,234,0.08),transparent_32%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.04),transparent_35%)]" />


            {/* Flowing lines */}
            <FlowingLines opacity={0.5} />

            {/* Content */}
            <div className="relative z-10 mx-auto flex min-h-screen w-full justify-center text-left">
                <motion.div
                    initial={ prefersReducedMotion ? false : {opacity: 0, y: 24,} }
                    animate={ prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0,}}
                    transition={{
                        duration: 0.7,
                        ease: "easeOut",
                    }}
                    className="flex min-h-screen w-full max-w-7xl flex-col"
                >
                    <div className="flex flex-1 translate-y-6 flex-col items-center justify-end pb-10 md:translate-y-10">
                        {/* Eyebrow */}
                    <motion.p
                        initial={prefersReducedMotion? false : {opacity: 0,y: 12,}}
                        animate={{ opacity: 1, y: 0,}}
                        transition={{
                            duration: 0.7,
                            delay: 0.1,
                            ease: "easeOut",
                        }}
                        className="mb-2 w-fit text-center text-[0.7rem] uppercase tracking-[0.6em] text-white/50 sm:text-sm"
                    >
                        Hola, soy
                    </motion.p>

                    {/* Name */}
                    <motion.h1
                        initial={ prefersReducedMotion ? false : {opacity: 0, y: 30,} }
                        animate={{ opacity: 1, y: 0,}}
                        transition={{
                            duration: 0.9,
                            delay: 0.15,
                            ease: "easeOut",
                        }}
                        className="font-primary text-6xl leading-[0.9] md:text-7xl lg:text-8xl xl:text-[115px] text-center"
                    >
                        KAREN MARI
                    </motion.h1>

                    {/* Role */}
                    <motion.p
                        initial={prefersReducedMotion? false: { opacity: 0, y: 14,}}
                        animate={{ opacity: 1, y: 0, }}
                        transition={{ duration: 0.8, delay: 0.35, ease: "easeOut",}}
                        className="mt-10 text-lg font-primary font-semibold uppercase tracking-[0.1em] text-green-primary md:text-xl xl:text-2xl text-center"
                    >
                        Full Stack Developer
                    </motion.p>
                    </div>

                    <div className="flex flex-1 flex-col justify-center pb-8">
                        {/* Description */}
                        <motion.p
                            initial={prefersReducedMotion? false: {opacity: 0,y: 14,}}
                            animate={{opacity: 1,y: 0,}}
                            transition={{duration: 0.8,delay: 0.45,ease: "easeOut",}}
                            className="mt-6 max-w-2xl text-base leading-8 text-white/70 sm:text-lg text-left"
                        >
                            Transformo <span className="text-green-primary font-semibold">ideas en experiencias</span> digitales intuitivas, funcionales y atractivas.
                        </motion.p>

                        {/* Actions */}
                        <motion.div
                            initial={prefersReducedMotion? false: {opacity: 0,y: 14,}}
                            animate={{opacity: 1,y: 0,}}
                            transition={{duration: 0.8,delay: 0.55,ease: "easeOut",
                            }}
                            className="mt-6 flex flex-wrap gap-4 justify-center md:justify-start"
                        >
                            <a
                                href="/cv/Mari_Karen.pdf"
                                download
                                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-3 sm:px-5 text-xs md:text-sm uppercase tracking-[0.28em] text-white transition-all duration-300 hover:border-purple-400/60 hover:bg-purple-400/10"
                            >
                                <Download size={18} className="hidden sm:block" />
                                Descargar CV
                            </a>

                            <ScrollLink
                                to="projects"
                                smooth
                                duration={1200}
                                offset={-80}
                                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-white/10 p-3 px-4 sm:px-5 text-xs md:text-sm uppercase tracking-[0.28em] text-white/80 transition-all duration-300 hover:border-purple-400/50 hover:text-purple-300"
                            >
                                Ver proyectos
                                <ArrowRight size={18} className="hidden sm:block"  />
                            </ScrollLink>
                        </motion.div>

                        {/* Social links */}
                        <motion.div
                            initial={prefersReducedMotion ? false : {opacity: 0, y: 14,}}
                            animate={{opacity: 1,y: 0,}}
                            transition={{
                                duration: 0.8,
                                delay: 0.65,
                                ease: "easeOut",
                            }}
                            className="mt-8 flex gap-5 justify-center md:justify-start"
                        >
                            <a
                                href="https://github.com/mariKaren"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-white/60 transition-colors duration-300 hover:text-purple-400"
                                aria-label="GitHub"
                            >
                                <FaGithub size={26} />
                            </a>

                            <a
                                href="https://www.linkedin.com/in/karen-mari/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-white/60 transition-colors duration-300 hover:text-purple-400"
                                aria-label="LinkedIn"
                            >
                                <FaLinkedin size={26} />
                            </a>
                        </motion.div>
                    </div>
                    

                    
                </motion.div>
            </div>

            {/* Scroll indicator */}
            <motion.div
                initial={prefersReducedMotion ? false : { opacity: 0,}}
                animate={{opacity: 1,}}
                transition={{duration: 1,delay: 1.2,}}
                className="absolute bottom-4 left-1/2 z-10 -translate-x-1/2"
            >
                <ScrollLink
                    to="about"
                    smooth
                    duration={1200}
                    offset={-80}
                    className="group flex cursor-pointer flex-col items-center gap-2"
                    aria-label="Scroll to about section"
                >
                    <span className="text-[0.6rem] uppercase tracking-[0.50em] text-white/40 transition-colors duration-300 group-hover:text-purple-400">
                        Scroll
                    </span>

                    <div className="relative h-6 w-px overflow-hidden bg-white/15">
                        <motion.div
                            className="absolute left-0 top-0 h-full w-full origin-top bg-purple-400"
                            initial={{
                                scaleY: 0,
                            }}
                            animate={
                                prefersReducedMotion
                                    ? {
                                        scaleY: 1,
                                    }
                                    : {
                                        scaleY: [0, 1, 0],
                                    }
                            }
                            transition={
                                prefersReducedMotion
                                    ? {
                                        duration: 0.3,
                                    }
                                    : {
                                        duration: 2,
                                        repeat: Infinity,
                                        repeatDelay: 0.8,
                                        ease: "easeInOut",
                                    }
                            }
                        />
                    </div>
                </ScrollLink>
            </motion.div>
        </section>
    );
}