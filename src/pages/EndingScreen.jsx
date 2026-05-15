import { useParams } from "react-router-dom";
import * as GAME_DATA from "../data/gameData";

export default function EndingScreen() {
    const { id } = useParams();

    // ดึงข้อมูลฉากจบจาก Data (0, 1, 2, 3, 4, 5)
    const endingData = GAME_DATA.endingsData[id];

    if (!endingData) {
        return (
            <div className="absolute inset-0 bg-black flex items-center justify-center text-zinc-500">
                <p>DATA CORRUPTED...</p>
                <button
                    onClick={() => window.location.replace("/")}
                    className="ml-4 underline"
                >
                    RESTART
                </button>
            </div>
        );
    }

    return (
        <div className="absolute inset-0 bg-black z-50 flex flex-col items-center p-6 text-center overflow-y-auto hide-scroll">
            {endingData.img && (
                <img
                    src={`/${endingData.img}`}
                    alt="Ending Image"
                    className="w-full max-w-md rounded-lg shadow-2xl mt-4 mb-6 object-cover border-2 fade-in"
                    onError={(e) => {
                        e.target.src = "";
                    }}
                />
            )}

            <h1
                className={`text-3xl sm:text-4xl font-black mb-2 uppercase tracking-widest drop-shadow-lg fade-in ${endingData.color}`}
            >
                {endingData.title}
            </h1>

            <p
                className={`text-sm font-bold tracking-widest mb-8 border-b pb-2 w-full max-w-sm fade-in ${endingData.border} ${endingData.color}`}
            >
                {endingData.subtitle}
            </p>

            <div
                className="text-left text-sm sm:text-base leading-relaxed space-y-4 max-w-lg mb-10 w-full text-zinc-400 fade-in"
                dangerouslySetInnerHTML={{ __html: endingData.lore }}
            ></div>

            <button
                onClick={() => window.location.replace("/")}
                className="bg-zinc-900 hover:bg-zinc-800 text-white font-bold py-4 px-8 rounded-lg border border-zinc-800 transition w-full max-w-xs uppercase tracking-widest mt-auto mb-10 shrink-0"
            >
                [ กลับสู่ความว่างเปล่า ]
            </button>
        </div>
    );
}
