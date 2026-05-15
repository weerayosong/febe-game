import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { teasers } from "../data/gameData";

export default function StartScreen() {
    const [teaserIdx, setTeaserIdx] = useState(0);
    const [isConnecting, setIsConnecting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const interval = setInterval(() => {
            setTeaserIdx((prev) => (prev + 1) % teasers.length);
        }, 7000);
        return () => clearInterval(interval);
    }, []);

    const handleStart = () => {
        setIsConnecting(true);
        setTimeout(() => navigate("/play"), 2200);
    };

    return (
        <div className="absolute inset-0 bg-black z-40 flex flex-col items-center justify-center p-6 text-center transition-opacity duration-1000">
            <div className="h-16 mb-2 flex items-center justify-center text-center text-zinc-400 italic w-full max-w-sm px-4">
                <span className="text-base sm:text-lg font-bold transition-opacity duration-1000">
                    {teasers[teaserIdx]}
                </span>
            </div>
            <img
                src="/img/mini777.png"
                alt="FE+BE Cover"
                className="w-full max-w-sm rounded-lg shadow-[0_0_40px_rgba(220,38,38,0.1)] mb-8 object-cover border border-zinc-800"
            />
            <h1 className="text-4xl font-black text-red-700 tracking-tighter uppercase mb-1 drop-shadow-lg">
                FE +{" "}
                <span className="line-through decoration-zinc-400">BE</span>
            </h1>
            <p className="text-[10px] text-zinc-400 uppercase tracking-[0.2em] mb-2 font-mono">
                Foreign Extraterrestrial Biological Entity
            </p>
            <p className="text-sm text-zinc-200 font-bold tracking-widest mb-10 border-b border-red-900 pb-2">
                ภารกิจลับฝ่ารังมรณะ
            </p>

            <button
                onClick={handleStart}
                disabled={isConnecting}
                className="w-full max-w-xs bg-red-950/80 hover:bg-red-900 text-zinc-300 font-black py-4 rounded-lg transition tracking-widest uppercase text-sm border border-red-800"
            >
                {isConnecting ? "CONNECTING..." : "[ INITIATE CONNECTION ]"}
            </button>
        </div>
    );
}
