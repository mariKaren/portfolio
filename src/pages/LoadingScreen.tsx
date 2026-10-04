import { useEffect, useState } from "react";

interface LoadingScreenProps {
    onComplete: () => void;
}

const loadingSteps = [
    { label: "loading core modules", at: 220 },
    { label: "importing experience", at: 700 },
    { label: "compiling projects", at: 1220 },
    { label: "rendering interface", at: 1700 },
] as const;

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
    const [progress, setProgress] = useState(0);
    const [currentStep, setCurrentStep] = useState<string>(loadingSteps[0].label);
    const [isReady, setIsReady] = useState(false);

    useEffect(() => {
        const startTime = Date.now();
        const duration = 2000;

        //Se ejecuta cada 40ms para actualizar el progreso y el paso actual
        const timer = window.setInterval(() => {
            const elapsed = Date.now() - startTime;//Cuanto tiempo ha pasado

            const nextProgress = Math.min(100,Math.round((elapsed / duration) * 100));//calcular el progreso en porcentaje

            setProgress(nextProgress);

            const activeStep = [...loadingSteps]
                .reverse()
                .find((step) => elapsed >= step.at);//queremos encontrar el último paso que ya alcanzamos

            if (activeStep) {
                setCurrentStep(activeStep.label);//actualizamos el paso actual
            }

            if (elapsed >= duration) {
                window.clearInterval(timer);//no necesitamos seguir ejecutando el código

                setProgress(100);
                setIsReady(true);

                window.setTimeout(() => {//esperamos un poco antes de llamar a onComplete para que el usuario vea que está listo
                    onComplete();
                }, 350);
            }
        }, 40);

        return () => window.clearInterval(timer);//evita que el intervalo siga ejecutándose si el componente desaparece antes de terminar.
    }, [onComplete]);

    return (
        <div className="tone-dark fixed inset-0 z-50 flex min-h-screen items-center justify-center overflow-hidden">
            {/* Grid background */}
            <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(245,239,234,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(245,239,234,0.035)_1px,transparent_1px)] [background-size:56px_56px]" />

            <div className="relative w-full max-w-2xl px-6 py-12 sm:px-10">

                {/* =========================================
                    ANIMATED CORE
                ========================================= */}
                <div className="mb-14 flex justify-center">
                    <div className="relative flex h-32 w-32 items-center justify-center">

                        {/* Outer rotating circle */}
                        <div className="absolute inset-0 rounded-full border border-dashed border-accent/40 animate-[spin_10s_linear_infinite]" />

                        {/* Second rotating circle */}
                        <div className="absolute inset-3 rounded-full border border-accent/20 animate-[spin_6s_linear_infinite_reverse]" />

                        {/* Main square */}
                        <div className="relative flex h-24 w-24 items-center justify-center border border-accent/60 bg-bg/85">

                            {/* Inner square */}
                            <div className="absolute inset-3 border border-accent/20" />

                            {/* Core */}
                            <div className="relative flex h-10 w-10 items-center justify-center border border-accent/80 text-sm font-mono text-accent animate-pulse">
                                {"</>"}
                            </div>
                        </div>
                    </div>
                </div>

                {/* =========================================
                    TITLE
                ========================================= */}
                <p className="mb-10 text-center text-[0.7rem] uppercase tracking-[0.6em] text-fg/75">
                    Initializing portfolio
                </p>

                {/* =========================================
                    CURRENT STATUS + PERCENTAGE
                ========================================= */}
                <div className="mb-3 flex items-center justify-between gap-6 font-mono text-[0.7rem] uppercase tracking-[0.25em] sm:text-xs">

                    <div className="flex min-w-0 items-center gap-3">
                        <span className="text-accent">
                            ■
                        </span>

                        <span
                            className={`truncate transition-colors duration-300 ${
                                isReady
                                    ? "text-accent"
                                    : "text-fg/75"
                            }`}
                        >
                            {isReady
                                ? "ready_"
                                : currentStep}
                        </span>
                    </div>

                    <span className="shrink-0 text-fg/75">
                        {progress}%
                    </span>
                </div>

                {/* =========================================
                    PROGRESS BAR
                ========================================= */}
                <div
                    className="relative h-[2px] w-full overflow-hidden bg-fg/15"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                >
                    <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-fg via-accent to-accent transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* =========================================
                    SYSTEM LOG
                ========================================= */}
                <div className="mt-7 space-y-2 font-mono text-xxs uppercase tracking-[0.15em]">

                    <p className={`transition-opacity duration-500 ${
                            progress >= 35
                                ? "text-accent/60"
                                : "text-fg/15"
                        }`}
                    >
                        &gt; verifying security protocols... ok
                    </p>

                    <p className={`transition-opacity duration-500 ${
                            progress >= 60
                                ? "text-accent/60"
                                : "text-fg/15"
                        }`}
                    >
                        &gt; loading core modules... ok
                    </p>

                    <p className={`transition-opacity duration-500 ${
                            progress >= 85
                                ? "text-accent/60"
                                : "text-fg/15"
                        }`}
                    >
                        &gt; rendering interface... ok
                    </p>

                </div>
            </div>
        </div>
    );
}
