import { useCallback, useSyncExternalStore } from "react";

// true mientras la media query se cumpla (se actualiza al cambiar el tamaño de pantalla)
export function useMediaQuery(query: string) {
    const subscribe = useCallback(
        (onChange: () => void) => {
            const media = window.matchMedia(query);
            media.addEventListener("change", onChange);
            return () => media.removeEventListener("change", onChange);
        },
        [query],
    );

    return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
