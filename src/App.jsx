import { BrowserRouter, Routes, Route } from "react-router-dom";
import StartScreen from "./pages/StartScreen";
import GamePlay from "./pages/GamePlay";
import EndingScreen from "./pages/EndingScreen";

export default function App() {
    return (
        <BrowserRouter>
            <div className="bg-black text-zinc-300 h-screen w-screen overflow-hidden flex justify-center selection:bg-red-900 relative">
                <div className="absolute inset-0 crt-overlay z-50 pointer-events-none"></div>
                <div className="w-full max-w-xl h-full flex flex-col bg-black border-x border-zinc-900 relative z-10">
                    <Routes>
                        <Route path="/" element={<StartScreen />} />
                        <Route path="/play" element={<GamePlay />} />
                        <Route path="/ending/:id" element={<EndingScreen />} />
                    </Routes>
                </div>
            </div>
        </BrowserRouter>
    );
}
