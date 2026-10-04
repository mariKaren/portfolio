interface FlowingLinesProps {
    opacity?: number;
}

const createWavePath = (index: number) => {
    const baseY = 420 + index * 6;

    return `
        M -80 ${baseY}

        C 120 ${baseY - 70},
          260 ${baseY - 90},
          410 ${baseY}

        C 560 ${baseY + 100},
          700 ${baseY + 115},
          820 ${baseY + 5}

        C 900 ${baseY - 120},
          980 ${baseY - 300},
          1110 ${baseY - 245}

        C 1210 ${baseY - 200},
          1150 ${baseY - 80},
          1080 ${baseY - 35}

        C 1010 ${baseY + 15},
          1080 ${baseY + 55},
          1190 ${baseY - 35}

        C 1270 ${baseY - 100},
          1320 ${baseY - 180},
          1400 ${baseY - 220}
    `;
};

export default function FlowingLines({
    opacity = 0.55,
}: FlowingLinesProps) {
    const totalLines = 42;

    return (
        <div
            className="pointer-events-none absolute inset-0 overflow-hidden"
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 1200 700"
                preserveAspectRatio="xMidYMid slice"
                className="absolute inset-0 h-full w-full"
                style={{ opacity }}
            >
                <defs>
                    <linearGradient
                        id="flowingLineGradient"
                        x1="0%"
                        y1="0%"
                        x2="100%"
                        y2="0%"
                    >
                        <stop
                            offset="0%"
                            stopColor="var(--color-fg)"
                            stopOpacity="0.18"
                        />

                        <stop
                            offset="45%"
                            stopColor="var(--color-fg)"
                            stopOpacity="0.32"
                        />

                        <stop
                            offset="72%"
                            stopColor="var(--color-accent)"
                            stopOpacity="0.28"
                        />

                        <stop
                            offset="88%"
                            stopColor="var(--color-accent)"
                            stopOpacity="0.22"
                        />

                        <stop
                            offset="100%"
                            stopColor="var(--color-accent)"
                            stopOpacity="0.08"
                        />
                    </linearGradient>
                </defs>

                <g
                    fill="none"
                    stroke="url(#flowingLineGradient)"
                    strokeWidth="1"
                >
                    {Array.from({
                        length: totalLines,
                    }).map((_, index) => (
                        <path
                            key={index}
                            d={createWavePath(index)}
                        />
                    ))}
                </g>
            </svg>
        </div>
    );
}