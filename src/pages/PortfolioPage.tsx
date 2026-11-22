import { useLocation } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import About from '../components/sections/About';
import Hero from '../components/sections/Hero';
import Projects from '../components/sections/Projects';
import Technology from '../components/sections/Technology';
import Contact from '../components/sections/Contact';
import Experience from '../components/sections/Experience';
import { HEADER_HEIGHT } from '../constants/layout';

// Three.js va en un chunk aparte: el hero se pinta sin esperarlo
const ShardField = lazy(() => import('../components/three/ShardField'));

// Posición en el documento sin contar transforms (las tarjetas aún tienen el desplazamiento de su animación de entrada)
function getDocumentTop(element: HTMLElement) {
    let top = 0;
    let node: HTMLElement | null = element;
    while (node) {
        top += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
    }
    return top;
}

export default function PortfolioPage() {
    const location = useLocation();

    useEffect(() => {
        if (!location.hash) {
            window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
            return;
        }

        const targetId = location.hash.replace('#', '');

        requestAnimationFrame(() => {
            const target = document.getElementById(targetId) ?? document.getElementById('projects');
            if (target) {
                window.scrollTo({ top: getDocumentTop(target) - HEADER_HEIGHT, left: 0, behavior: 'auto' });
            }

            // Quita el #seccion de la URL sin pasar por el router (evita que el efecto vuelva a correr y suba al inicio)
            window.history.replaceState(window.history.state, '', location.pathname);
        });
    }, [location.pathname, location.hash]);

    return (
        <>
            <div className="relative">
                <Hero/>
                <About/>
                <Suspense fallback={null}>
                    <ShardField/>
                </Suspense>
            </div>
            <Experience/>
            <Projects/>
            <Technology/>
            <Contact/>
        </>
    );
}
