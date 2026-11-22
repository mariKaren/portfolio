import { useSyncExternalStore } from "react";

// Estado de la intro del hero: el texto y el nav esperan a que estalle el cuadrado de vidrio.
// Solo corre al entrar por la home; en cualquier otra ruta la página arranca lista.
let ready = window.location.pathname !== "/";
const listeners = new Set<() => void>();

export function markIntroReady() {
    if (ready) return;
    ready = true;
    listeners.forEach((listener) => listener());
}

export const isIntroReady = () => ready;

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};

export const useIntroReady = () => useSyncExternalStore(subscribe, isIntroReady);
