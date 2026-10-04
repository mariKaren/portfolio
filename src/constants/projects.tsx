import type { JSX } from "react";

import motor from "../assets/projects/motor.avif";

import lirico from "../assets/projects/lirico.avif";

import popstars from "../assets/projects/popstars.avif";

import crm01 from "../assets/projects/crm/crm.avif";
import crm02 from "../assets/projects/crm/crm-1.avif";
import crm03 from "../assets/projects/crm/crm-2.avif";
import crm04 from "../assets/projects/crm/crm-3.avif";

import bwc from "../assets/projects/bwc/bwc.avif";
import bwc01 from "../assets/projects/bwc/bwc-01.avif";
import bwc02 from "../assets/projects/bwc/bwc-02.avif";
import bwc03 from "../assets/projects/bwc/bwc-03.avif";

import mlj from "../assets/projects/mlj.png";
import lga from "../assets/projects/lga.avif";

export interface Project {
  slug: string;
  number: string;
  title: string;
  category: string;
  summary: string;
  image?: string;
  gallery?: string[];
  technologies: string[];
  githubUrl?: string;
  demoUrl?: string;
  inactiveNotice?: string;
  galleryNotice?: string;
  isProfessional?: boolean;
  role: string;
  details: string[];
  description: JSX.Element;
}

export const projects: Project[] = [
  {
    slug: "beon-motor",
    image: motor,
    number: "01",
    category: "Web corporativa · Multi-idioma",
    title: "Beon Motor",
    summary:
      "Web corporativa de Beon Worldwide especializada en experiencias y eventos del sector del motor, con contenido multi-idioma y herramientas de gestión.",
    technologies: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "React Router",
      "Supabase",
      "i18next",
    ],
    demoUrl: "https://beon-motor.com/es",
    isProfessional: true,
    role: "Desarrollo frontend / Full-stack",
    details: [
      "Arquitectura multi-idioma",
      "Panel de administración",
      "Animaciones y experiencia responsive",
    ],
    description: (
      <>
        <p>
          Beon Motor es una web corporativa de Beon Worldwide especializada en
          experiencias y eventos del sector del motor, desde test drives y
          track days hasta presentaciones, roadshows y formación comercial.
        </p>

        <p>
          Participé de forma mayoritaria en el desarrollo de la plataforma desde cero,
          trabajando en la construcción de la interfaz, las diferentes páginas de
          servicios, la sección dedicada al Circuito Aspar y el panel de
          administración.
        </p>

        <p>
          El proyecto cuenta con una fuerte componente visual, con
          animaciones, transiciones y diferentes elementos interactivos
          integrados a lo largo de la navegación, además de un diseño
          responsive adaptado a diferentes dispositivos.
        </p>

        <p>
          También trabajé en la implementación multi-idioma, SEO,
          accesibilidad, formularios, aspectos legales y diferentes
          funcionalidades de gestión y configuración mediante Supabase.
        </p>
      </>
    ),
  },

  {
    slug: "casting",
    image: lga,
    number: "02",
    category: "Plataforma web · Gestión de castings",
    title: "Casting",
    summary:
      "Plataforma de gestión de castings para La Gran Audición, con candidaturas, audiciones, votaciones, citaciones y comunicación con participantes.",
    technologies: [
      "Next.js",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "Resend",
    ],
    demoUrl: "https://www.lagranaudicion.com/",
    isProfessional: true,
    role: "Desarrollo full-stack",
    details: [
      "Gestión de candidaturas y audiciones",
      "Citaciones por ciudad y horario",
      "Roles, permisos y votaciones",
    ],
    description: (
      <>
        <p>
          Formé parte del equipo encargado de construir beCasting, la
          plataforma de gestión de castings desarrollada para La Gran
          Audición. El sistema centraliza las candidaturas, fichas de
          participantes, votaciones, citaciones, audiciones y comunicación con
          los candidatos durante todo el proceso de selección.
        </p>

        <p>
          Mi trabajo estuvo centrado principalmente en el panel de
          administración y en la gestión del proceso de audiciones. Participé
          en la creación del sistema de citaciones por ciudad y franja
          horaria, incluyendo cupos, permisos, filtros y notificaciones, así
          como en las herramientas necesarias para controlar el estado de cada
          candidatura.
        </p>

        <p>
          También trabajé en la ficha y gestión de candidatos, el sistema de
          notas y votaciones, la subida de vídeos, analítica y diferentes
          funcionalidades del formulario de inscripción. El objetivo era que
          el equipo pudiera gestionar todo el proceso desde un único entorno
          sin duplicar información ni depender de procesos manuales.
        </p>

        <p>
          A nivel backend, participé en la definición de estructuras de base
          de datos, migraciones, funciones y permisos mediante Supabase y
          PostgreSQL. También trabajé en la integración de los diferentes
          flujos de comunicación y notificaciones necesarios durante las
          distintas fases del casting.
        </p>
      </>
    ),
  },

  {
    slug: "lirico",
    image: lirico,
    number: "03",
    category: "Reservas · Desarrollo y evolución de plataformas",
    title: "Rooftop Lírico",
    summary:
      "Sistema de reservas y evolución de las plataformas de Lírico y Teatro Calderón, con automatización de contenidos, gestión interna y mejoras de arquitectura.",
    inactiveNotice:
      "La plataforma de reservas se encuentra actualmente inactiva por retraso en la apertura del local.",
    technologies: [
      "Laravel",
      "PHP",
      "React",
      "Inertia.js",
      "TypeScript",
      "Livewire",
      "MySQL",
      "Resend",
      "APIs",
    ],
    demoUrl: "https://rooftoplirico.com/es",
    isProfessional: true,
    role: "Desarrollo full-stack y mantenimiento web",
    details: [
      "Sistema de reservas y control de aforo",
      "Sincronización entre plataformas",
      "Mantenimiento y refactorización",
    ],
    description: (
      <>
        <h3 className="text-xl font-bold text-fg/90">Sistema de reservas para Rooftop Lírico</h3>

        <p>
          Desarrollé un sistema de reservas propio para el servicio de brunch
          de Lírico, pensado para gestionar un aforo limitado, calendarios
          variables y diferentes tipos de reserva sin depender de plataformas
          externas. El proyecto incluía tanto el flujo de reserva para clientes
          como un panel interno para la gestión de la operativa.
        </p>

        <p>
          Construí el flujo de reserva en React e Inertia.js, con selección de
          fecha, turno, disponibilidad y datos del cliente, además de soporte
          bilingüe. El calendario y las franjas horarias eran configurables
          para adaptarse a días cerrados, turnos especiales y reservas de
          grupos grandes.
        </p>

        <p>
          Una de las partes más importantes fue el control de aforo.
          Implementé transacciones y bloqueo de filas en base de datos para
          evitar sobreventas cuando varias personas intentaban reservar el
          último cupo disponible. También desarrollé una lista de espera FIFO
          para gestionar automáticamente la liberación y reasignación de
          plazas.
        </p>

        <p>
          El panel administrativo permitía gestionar reservas, días cerrados,
          turnos, grupos grandes y aprobaciones manuales para reservas de más
          de 10 personas. Los clientes podían cancelar o modificar sus
          reservas mediante enlaces firmados enviados por email, sin necesidad
          de crear una cuenta. También desarrollé los emails transaccionales y
          las plantillas bilingües mediante Resend.
        </p>

        <h3 className="text-xl font-bold text-fg/90">Teatro Calderón & Rooftop Lírico</h3>

        <p>
          Posteriormente trabajé en el mantenimiento y evolución de las
          plataformas de Teatro Calderón y Rooftop Lírico, con especial foco en
          mejorar la gestión de contenidos, automatizar procesos y reducir la
          duplicación de información entre ambos sitios.
        </p>

        <p>
          En Teatro Calderón desarrollé una API para que Rooftop Lírico pudiera
          consumir automáticamente los espectáculos, horarios y descuentos
          gestionados desde Calderón. De esta forma, la información se
          mantenía centralizada y se evitaba tener que actualizar manualmente
          los mismos contenidos en ambas plataformas.
        </p>

        <p>
          El trabajo incluyó ademásun sistema de reseñas con invitaciones mediante enlaces únicos y gestión desde el panel administrativo  mejoras de SEO y redirecciones. Se
          eliminaron integraciones obsoletas, rutas y archivos sin uso, y se
          migró información que estaba hardcodeada hacia una gestión
          centralizada mediante base de datos.
        </p>
      </>
    ),
  },

  {
    slug: "popstars-madrid",
    number: "04",
    category: "Reservas · Experiencias gastronómicas",
    title: "Popstars Madrid",
    image: popstars,
    summary:
      "Plataforma web de reservas y experiencias gastronómicas desarrollada desde cero, con gestión de reservas, dashboard y diseño responsive.",
    technologies: [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Supabase",
    ],
    demoUrl: "https://popstarsmadrid.com/",
    isProfessional: true,
    role: "Desarrollo full-stack",
    details: [
      "Desarrollo frontend y backend",
      "Sistema de reservas y gestión",
      "Supabase e integración de datos",
    ],
    description: (
      <>
        <p>
          Participé en el desarrollo de Popstars Madrid desde sus primeras
          etapas, construyendo la plataforma a partir de un diseño visual
          proporcionado y adaptándolo a diferentes dispositivos y tamaños de
          pantalla.
        </p>

        <p>
          Mi trabajo estuvo principalmente centrado en la maquetación y el
          desarrollo frontend. Implementé diferentes secciones del sitio, los
          formularios de reservas y parte del dashboard utilizado para la
          gestión de la plataforma.
        </p>

        <p>
          También trabajé en la integración y desarrollo de la capa backend con
          Supabase, realizando ajustes en la gestión de datos y en la lógica
          necesaria para el funcionamiento de las reservas y otras
          funcionalidades de la plataforma.
        </p>

        <p>
          Además, trabajé en la creación de componentes reutilizables,
          optimización de imágenes y rendimiento, SEO y analítica.
          Posteriormente participé en la evolución del proyecto mediante nuevas
          funcionalidades, mejoras de interfaz y correcciones realizadas sobre
          la plataforma.
        </p>
      </>
    ),
  },

  {
    slug: "crm-portfolio",
    number: "05",
    category: "CRM interno · Gestión comercial",
    title: "CRM de Acuerdos y Prensa",
    summary:
      "CRM interno para centralizar la gestión comercial: acuerdos, contactos, presupuesto, entregas y permisos por rol.",
    image: crm01,
    gallery: [crm01, crm02, crm03, crm04],
    galleryNotice: "Los datos que aparecen en las capturas son ficticios.",
    isProfessional: true,
    technologies: [
      "React 19",
      "TypeScript",
      "Supabase",
      "PostgreSQL",
      "Cloudflare Workers",
      "TanStack",
    ],
    role: "Diseño y desarrollo full-stack",
    details: [
      "CRM unificado por acuerdos y medios",
      "KPIs de presupuesto y ejecución",
      "Permisos por rol con RLS",
    ],
    description: (
      <>
        <p>
          Este proyecto nace de una necesidad real del equipo operativo: cada
          área llevaba su propia información en planillas distintas. Los
          acuerdos comerciales con medios, la prensa, los contactos, el
          presupuesto y el estado de cada entrega estaban fragmentados, lo que
          hacía muy difícil saber qué estaba ejecutado, qué faltaba cerrar y
          quién había hecho cada cambio.
        </p>

        <p>
          Diseñé y desarrollé un CRM interno para centralizar todo ese contexto
          en una sola fuente de verdad. La idea era que el equipo pudiera
          entrar a un mismo sistema y ver de un vistazo proyectos activos,
          acuerdos pendientes, contactos relevantes, presupuesto ejecutado y
          seguimiento de entregas, sin depender de Excel ni de varias
          herramientas desconectadas.
        </p>

        <p>
          La solución está construida sobre Supabase, con PostgreSQL, Auth y
          Row Level Security para que cada rol vea solo lo que corresponde.
          Además, desarrollé módulos de contactos, acuerdos, producción,
          configuración y auditoría. El modelo de negocio se pensó para que el
          “acuerdo” fuera el eje principal — tanto los acuerdos comerciales con
          medios como el canje, que se maneja como un tipo específico de
          acuerdo sin romper la lógica del sistema.
        </p>

        <p>
          En la capa de producto, diseñé dashboards y vistas orientadas a
          decisión: KPI del negocio, próximos contactos, ejecución por
          proyecto, presupuestos ON/OFF y un tablero kanban para entregas. El
          foco estaba en que la interfaz dejara claro el estado real del
          negocio, con contexto operativo y sin ruido innecesario.
        </p>
      </>
    ),
  },

  {
    slug: "book-worms-club",
    number: "06",
    category: "Web corporativa · Producto digital",
    title: "Book Worms Club",
    summary:
      "Plataforma full-stack para descubrir libros: catálogo, reseñas, wishlist y panel de administración por roles.",
    image: bwc,
    gallery: [bwc, bwc01, bwc02, bwc03],
    technologies: [
      "React",
      "TypeScript",
      "Tailwind",
      "PHP",
      "MySQL",
      "Laravel",
    ],
    githubUrl: "https://github.com/mariKaren/bwcProyectoFinal",
    role: "Desarrollo full-stack",
    details: [
      "Autenticación por roles",
      "Wishlist y reseñas",
      "Panel de administración",
    ],
    description: (
      <>
        <p>
          Aplicación <strong>Full-Stack</strong> para la gestión y
          descubrimiento de libros. Cuenta con un sistema de{" "}
          <strong>autenticación</strong> por roles (Usuario/Admin) mediante
          Laravel Sanctum, permitiendo a los lectores administrar su{" "}
          <strong>wishlist</strong> y escribir <strong>reseñas</strong>,
          mientras que los administradores moderan el contenido y gestionan el
          catálogo (CRUD de libros y autores) a través de un{" "}
          <strong>panel de control</strong> dedicado.
        </p>
      </>
    ),
  },

  {
    slug: "my-little-joke",
    number: "07",
    category: "Aplicación web · API",
    title: "My Little Joke",
    summary:
      "Aplicación React para explorar bromas de JokeAPI: filtros por categoría, favoritos, bloqueos y paginación.",
    image: mlj,
    technologies: [
      "React",
      "TypeScript",
      "Tailwind",
      "JokeAPI",
      "SweetAlert2",
    ],
    githubUrl: "https://github.com/mariKaren/myLittleJoke.git",
    demoUrl: "https://mylittlejoke.netlify.app/",
    role: "Desarrollo frontend",
    details: [
      "Consumo de API",
      "Favoritos y bloqueos",
      "Paginación y control de peticiones",
    ],
    description: (
      <>
        <p>
          <strong>MyLittleJoke</strong> es una app web creada con{" "}
          <strong>React, TypeScript</strong> y{" "}
          <strong>TailwindCSS</strong> que se conecta a la{" "}
          <strong>JokeAPI</strong> para mostrar bromas por categoría. Permite
          guardar favoritas, bloquear las no deseadas y cuenta con una 404 con
          humor 🎭.
        </p>

        <p>
          Incluye paginación, control de peticiones y alertas interactivas con{" "}
          <strong>SweetAlert2</strong>, además de diferentes estados de
          navegación y gestión de la información recibida desde la API.
        </p>
      </>
    ),
  },
];