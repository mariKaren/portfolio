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
        <div className="fixed inset-0 z-50 flex min-h-screen items-center justify-center overflow-hidden bg-[#060606] text-white">
            {/* Grid background */}
            <div className="absolute inset-0 opacity-70 [background-image:linear-gradient(rgba(255,255,255,0.04)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.04)_1px,transparent_1px)] [background-size:56px_56px]" />

            {/* Purple ambient glow */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(147,51,234,0.16),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(255,255,255,0.05),transparent_35%)]" />

            <div className="relative w-full max-w-2xl px-6 py-12 sm:px-10">

                {/* =========================================
                    ANIMATED CORE
                ========================================= */}
                <div className="mb-14 flex justify-center">
                    <div className="relative flex h-32 w-32 items-center justify-center">

                        {/* Outer rotating circle */}
                        <div className="absolute inset-0 rounded-full border border-dashed border-purple-500/40 animate-[spin_10s_linear_infinite]" />

                        {/* Second rotating circle */}
                        <div className="absolute inset-3 rounded-full border border-purple-400/20 animate-[spin_6s_linear_infinite_reverse]" />

                        {/* Main square */}
                        <div className="relative flex h-24 w-24 items-center justify-center border border-purple-500/60 bg-black/40">

                            {/* Inner square */}
                            <div className="absolute inset-3 border border-purple-400/20" />

                            {/* Core */}
                            <div className="relative flex h-10 w-10 items-center justify-center border border-purple-400/80 text-sm font-mono text-purple-400 animate-pulse">
                                {"</>"}
                            </div>
                        </div>
                    </div>
                </div>


                {/* =========================================
                    TITLE
                ========================================= */}
                <p className="mb-10 text-center text-[0.7rem] uppercase tracking-[0.6em] text-white/55">
                    Initializing portfolio
                </p>


                {/* =========================================
                    CURRENT STATUS + PERCENTAGE
                ========================================= */}
                <div className="mb-3 flex items-center justify-between gap-6 font-mono text-[0.7rem] uppercase tracking-[0.25em] sm:text-xs">

                    <div className="flex min-w-0 items-center gap-3">
                        <span className="text-purple-500">
                            ■
                        </span>

                        <span
                            className={`truncate transition-colors duration-300 ${
                                isReady
                                    ? "text-purple-400"
                                    : "text-white/65"
                            }`}
                        >
                            {isReady
                                ? "ready_"
                                : currentStep}
                        </span>
                    </div>

                    <span className="shrink-0 text-white/65">
                        {progress}%
                    </span>
                </div>


                {/* =========================================
                    PROGRESS BAR
                ========================================= */}
                <div
                    className="relative h-[2px] w-full overflow-hidden bg-white/10"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progress}
                >
                    <div
                        className="absolute inset-y-0 left-0 bg-gradient-to-r from-white via-purple-400 to-purple-500 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>


                {/* =========================================
                    SYSTEM LOG
                ========================================= */}
                <div className="mt-7 space-y-2 font-mono text-[0.65rem] uppercase tracking-[0.15em]">

                    <p className={`transition-opacity duration-500 ${
                            progress >= 35
                                ? "text-purple-500/60"
                                : "text-white/10"
                        }`}
                    >
                        &gt; verifying security protocols... ok
                    </p>

                    <p className={`transition-opacity duration-500 ${
                            progress >= 60
                                ? "text-purple-500/60"
                                : "text-white/10"
                        }`}
                    >
                        &gt; loading core modules... ok
                    </p>

                    <p className={`transition-opacity duration-500 ${
                            progress >= 85
                                ? "text-purple-500/60"
                                : "text-white/10"
                        }`}
                    >
                        &gt; rendering interface... ok
                    </p>

                </div>
            </div>
        </div>
    );
}