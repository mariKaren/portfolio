import { SectionBase } from "../ui/SectionBase";
import { ProjectCard } from "../ui/ProjectCard";
import { projects } from "../../constants/projects";

export default function Projects() {
    return (
        <SectionBase id="projects" tone="dark" number="03" label="Proyectos">

                <div>
                    {projects.map((project, index) => (
                        <ProjectCard
                            key={project.title}
                            slug={project.slug}
                            number={project.number}
                            title={project.title}
                            category={project.category}
                            summary={project.summary}
                            image={project.image}
                            technologies={project.technologies}
                            githubUrl={project.githubUrl}
                            demoUrl={project.demoUrl}
                            inactiveNotice={project.inactiveNotice}
                            isProfessional={project.isProfessional}
                            reverse={index % 2 !== 0}
                        />
                    ))}
                </div>
        </SectionBase>
    );
}
