import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGameEngine } from "../hooks/useGameEngine";
import StoryLog from "../components/ui/StoryLog";
import * as GAME_DATA from "../data/gameData";

export default function GamePlay() {
    const navigate = useNavigate();
    const {
        player,
        setPlayer,
        logs,
        activePanel,
        setActivePanel,
        currentEnemy,
        addLog, // เพิ่ม addLog ตรงนี้ครับ
        addDialog,
        handleCombatAction,
        advancePhase,
        activeQuest,
        consequences,
        setConsequences,
        endingScores,
        setEndingScores,
        checkEndOfSector,
        proceedNextSector,
    } = useGameEngine();

    // รัน Intro บทสนทนาเมื่อโหลดหน้าเกมครั้งแรก
    useEffect(() => {
        if (logs.length === 0) {
            let delay = 0;
            GAME_DATA.introDialogue.forEach((line) => {
                setTimeout(() => addDialog(line.speaker, line.text), delay);
                delay += 2500;
            });
        }
    }, [addDialog, logs.length]);

    // จัดการฉากจบลับที่ 0 (กรณีไม่ผ่านเงื่อนไขใดเลย)
    useEffect(() => {
        if (activePanel === "final") {
            const anyUnlocked = [1, 2, 3, 4, 5].some(
                (id) => endingScores[id] >= 3,
            );
            if (!anyUnlocked) {
                const timer = setTimeout(() => {
                    navigate("/ending/0");
                }, 5000);
                return () => clearTimeout(timer);
            }
        }
    }, [activePanel, endingScores, navigate]);

    // ตัวช่วยคำนวณ Text ของปุ่ม Advance
    const getAdvanceButtonContent = () => {
        if (player.sector === 13)
            return {
                text: "ก้าวลึกเข้าไปในความมืด",
                cost: "เผชิญหน้าความกลัว",
            };
        if (player.phase === 1)
            return { text: "เดินหน้าสำรวจซากยาน", cost: "-3 O₂" };
        if (player.phase === 2)
            return { text: "ก้าวเข้าสู่เงามืด (ระวังภัย)", cost: "-2 O₂" };
        return { text: "เข้าสู่ห้องคลังอาวุธ", cost: "พักผ่อน" };
    };
    const btnContent = getAdvanceButtonContent();

    return (
        <div className="flex-1 flex flex-col h-full">
            {/* Header */}
            <header className="border-b border-zinc-800 bg-zinc-900/40 p-4 flex justify-between items-center flex-none">
                <div>
                    <h1 className="text-2xl font-black text-red-700 tracking-tighter uppercase">
                        FE+BE
                    </h1>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-widest">
                        {player.sector === 13
                            ? "บททดสอบสุดท้าย"
                            : `เฟส ${player.phase}`}
                    </p>
                </div>
                <div className="text-right">
                    <p className="text-sm text-red-500 font-bold animate-pulse">
                        เซกเตอร์: <span>{player.sector}</span>
                    </p>
                    <p className="text-[10px] text-zinc-500">CPT. PIKA</p>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col p-4 overflow-hidden relative">
                {/* Status Bars */}
                <div className="grid grid-cols-2 gap-3 mb-4 flex-none">
                    <div className="bg-zinc-950 p-3 border border-zinc-800 rounded-lg shadow-inner">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-[11px] text-zinc-400 font-bold">
                                พลังชีวิต (HP)
                            </span>
                            <span className="text-2xl font-black text-red-600">
                                {player.hp}
                            </span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 rounded-full">
                            <div
                                className="bg-red-700 h-full rounded-full transition-all duration-300"
                                style={{
                                    width: `${(player.hp / player.maxHp) * 100}%`,
                                }}
                            ></div>
                        </div>
                        <div className="grid grid-cols-2 mt-2 text-[10px] gap-1 text-zinc-500 font-bold">
                            <div>
                                ATK:{" "}
                                <span className="text-white">
                                    {player.attack}
                                </span>
                            </div>
                            <div>
                                DEF:{" "}
                                <span className="text-white">{player.def}</span>
                            </div>
                            <div>
                                CRIT:{" "}
                                <span className="text-white">
                                    {player.crit}%
                                </span>
                            </div>
                            <div>
                                LUCK:{" "}
                                <span className="text-white">
                                    {player.luck}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-zinc-950 p-3 border border-zinc-800 rounded-lg shadow-inner">
                        <div className="flex justify-between items-end mb-2">
                            <span className="text-[11px] text-zinc-400 font-bold">
                                ออกซิเจน (O₂)
                            </span>
                            <span className="text-2xl font-black text-blue-500">
                                {player.o2}
                            </span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 rounded-full">
                            <div
                                className="bg-blue-600 h-full rounded-full transition-all duration-300"
                                style={{
                                    width: `${(player.o2 / player.maxO2) * 100}%`,
                                }}
                            ></div>
                        </div>
                        <div className="mt-2 text-[10px] text-zinc-500 flex flex-col gap-1 font-bold">
                            <span>
                                สถานะคลื่น:{" "}
                                <span className="text-emerald-500 animate-pulse">
                                    เชื่อมต่อ
                                </span>
                            </span>
                            <span>
                                ผู้ติดต่อ:{" "}
                                <span className="text-zinc-400">
                                    "Lieutenant"
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Story Log Component */}
                <StoryLog logs={logs} />

                {/* --- Panels (Absolute Overlays) --- */}

                {/* Enemy Panel */}
                {activePanel === "enemy" && currentEnemy && (
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-black p-6 rounded-xl border border-red-900 shadow-[0_0_50px_rgba(220,38,38,0.3)] z-20 w-11/12 max-w-sm text-center">
                        <p className="text-[10px] text-red-600 font-black tracking-widest mb-2 animate-pulse">
                            !! BIO-HAZARD !!
                        </p>
                        <h3 className="text-2xl font-black text-white mb-1 tracking-tight uppercase">
                            {currentEnemy.name}
                        </h3>
                        <p className="text-[10px] text-zinc-500 mb-4 italic leading-snug">
                            {currentEnemy.desc}
                        </p>
                        <div className="flex justify-between text-xs font-bold mb-1 text-zinc-400">
                            <span>พลังชีวิตของมัน</span>
                            <span className="text-xl text-red-600 font-black">
                                {currentEnemy.hp}
                            </span>
                        </div>
                        <div className="w-full bg-zinc-900 h-2 rounded-full mb-3">
                            <div
                                className="bg-red-700 h-full rounded-full transition-all duration-300"
                                style={{
                                    width: `${(currentEnemy.hp / currentEnemy.maxHp) * 100}%`,
                                }}
                            ></div>
                        </div>
                        <p className="text-[10px] text-zinc-600 text-right mt-2 font-bold">
                            ความอันตราย:{" "}
                            <span className="text-red-500">
                                {currentEnemy.atk}
                            </span>
                        </p>
                    </div>
                )}

                {/* Perk Panel */}
                {activePanel === "perk" && (
                    <div className="absolute inset-0 bg-black/95 z-30 flex flex-col p-6 overflow-hidden">
                        <h2 className="text-yellow-600 font-black text-xl mb-2 tracking-wide uppercase text-center mt-4">
                            ARMORY ROOM
                        </h2>
                        <div className="text-xs text-zinc-400 mb-4 bg-zinc-950 p-4 rounded-lg border border-zinc-800 w-full flex-none">
                            <p className="italic">
                                "ผู้กอง! สแกนเนอร์เจอห้องคลังอาวุธอยู่ใกล้ๆ
                                ประตูถูกงัดเปิดไว้
                                รีบเข้าไปหยิบของอัปเกรดเตรียมความพร้อมก่อนที่พวกมันจะแห่มาเถอะ!"
                                <br />-{" "}
                                <span className="text-blue-500 font-bold">
                                    Lieutenant
                                </span>
                            </p>
                        </div>
                        <div className="flex-1 w-full grid grid-cols-1 gap-2 overflow-y-auto pb-4 hide-scroll">
                            {GAME_DATA.perks.slice(0, 4).map((perk, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        let newPlayer = { ...player };

                                        switch (perk.name) {
                                            case "โมดูลปืนลูกซองพลาสมา":
                                                newPlayer.attack += 15;
                                                newPlayer.crit += 2;
                                                newPlayer.def -= 2;
                                                break;
                                            case "เกราะไทเทเนียมอาบสารละลาย":
                                                newPlayer.def += 8;
                                                newPlayer.luck -= 2;
                                                break;
                                            case "ถังออกซิเจนอัดแท่ง":
                                                newPlayer.maxO2 += 30;
                                                newPlayer.o2 = newPlayer.maxO2;
                                                break;
                                            case "แอมพูลกระตุ้นประสาทหลอน":
                                                newPlayer.crit += 8;
                                                newPlayer.maxHp -= 20;
                                                newPlayer.hp = Math.min(
                                                    newPlayer.hp,
                                                    newPlayer.maxHp,
                                                );
                                                break;
                                            case "มีดผ่าตัดทหารแพทย์":
                                                newPlayer.attack += 8;
                                                newPlayer.luck += 5;
                                                break;
                                            case "ปืนพ่นไฟความร้อนสูง":
                                                newPlayer.attack += 20;
                                                newPlayer.maxO2 -= 15;
                                                newPlayer.o2 = Math.min(
                                                    newPlayer.o2,
                                                    newPlayer.maxO2,
                                                );
                                                break;
                                            case "เครื่องกระตุ้นเซลล์ต้นกำเนิด":
                                                newPlayer.maxHp += 30;
                                                newPlayer.hp = Math.min(
                                                    newPlayer.maxHp,
                                                    newPlayer.hp + 30,
                                                );
                                                newPlayer.def += 2;
                                                break;
                                            case "หน้ากากกรองพิษระดับสูง":
                                                newPlayer.maxO2 += 25;
                                                newPlayer.o2 += 25;
                                                newPlayer.luck += 3;
                                                break;
                                            case "เลนส์ตาจับความร้อน":
                                                newPlayer.attack += 12;
                                                newPlayer.crit += 5;
                                                break;
                                            case "เซรุ่มต้านกรด":
                                                newPlayer.def += 5;
                                                newPlayer.maxHp += 10;
                                                newPlayer.hp = Math.min(
                                                    newPlayer.maxHp,
                                                    newPlayer.hp + 10,
                                                );
                                                break;
                                            case "แบตเตอรี่สำรอง":
                                                newPlayer.maxO2 += 20;
                                                newPlayer.o2 += 20;
                                                newPlayer.luck += 2;
                                                break;
                                            case "ระบบรีไซเคิลอากาศ":
                                                newPlayer.maxO2 += 40;
                                                newPlayer.o2 += 40;
                                                newPlayer.luck -= 3;
                                                break;
                                            default:
                                                break;
                                        }

                                        setPlayer(newPlayer);
                                        addLog(
                                            `> [ ติดตั้งจากคลังแสง: ${perk.name} ]`,
                                            "text-yellow-500 text-[10px] font-bold",
                                        );
                                        setActivePanel(null);
                                        checkEndOfSector();
                                    }}
                                    className="w-full bg-zinc-950 border border-zinc-800 p-3 rounded-lg text-left transition hover:border-yellow-600 shadow-md"
                                >
                                    <div className="text-yellow-500 font-bold text-[12px] uppercase">
                                        {perk.name}
                                    </div>
                                    <div
                                        className="text-[10px] text-zinc-400 mt-1"
                                        dangerouslySetInnerHTML={{
                                            __html: perk.desc.replace(
                                                /O2/g,
                                                "O<sub>2</sub>",
                                            ),
                                        }}
                                    ></div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Quest Panel */}
                {activePanel === "quest" && activeQuest && (
                    <div className="absolute inset-0 bg-black z-30 flex flex-col p-6 overflow-hidden">
                        <h2 className="text-red-700 font-black text-xl mb-2 tracking-widest uppercase text-center mt-4">
                            {activeQuest.title || "ทางเลือกในความมืด"}
                        </h2>
                        <div
                            className="text-sm text-zinc-400 mb-4 bg-zinc-950 p-4 rounded-lg border border-zinc-900 w-full flex-none italic leading-relaxed"
                            dangerouslySetInnerHTML={{
                                __html: activeQuest.desc,
                            }}
                        ></div>
                        <div className="flex-1 w-full flex flex-col gap-2 overflow-y-auto pb-4 hide-scroll">
                            {activeQuest.choices.map((choice, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => {
                                        if (choice.scores) {
                                            let newScores = { ...endingScores };
                                            for (let key in choice.scores)
                                                newScores[key] +=
                                                    choice.scores[key];
                                            setEndingScores(newScores);
                                        } else if (choice.id !== 0) {
                                            setEndingScores((prev) => ({
                                                ...prev,
                                                [choice.id]:
                                                    prev[choice.id] + 1,
                                            }));
                                        }
                                        setConsequences(choice.result);
                                        setActivePanel("consequence");
                                    }}
                                    className="w-full bg-zinc-950 border border-zinc-800 hover:border-zinc-600 p-4 rounded-lg text-left transition"
                                >
                                    <div className="text-zinc-400 font-bold text-xs leading-relaxed">
                                        {choice.text}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Consequence Panel */}
                {activePanel === "consequence" && (
                    <div className="absolute inset-0 bg-black z-40 flex flex-col p-6 overflow-hidden">
                        <div className="flex-1 flex flex-col justify-center gap-6 text-sm sm:text-base leading-relaxed overflow-y-auto hide-scroll pb-10">
                            {consequences.map((text, idx) => (
                                <p
                                    key={idx}
                                    className="text-zinc-400 font-bold fade-in-slow text-center italic"
                                >
                                    {text}
                                </p>
                            ))}
                        </div>
                        <button
                            onClick={() => {
                                setActivePanel(null);
                                if (player.sector === 13) {
                                    setPlayer((p) => ({
                                        ...p,
                                        phase: p.phase + 1,
                                    }));
                                } else {
                                    proceedNextSector();
                                }
                            }}
                            className="w-full bg-zinc-900 hover:bg-zinc-800 text-zinc-400 font-black py-4 rounded-lg transition tracking-widest uppercase text-xs border border-zinc-700"
                        >
                            [ ตั้งสติ แล้วลุยต่อ ]
                        </button>
                    </div>
                )}

                {/* Final Panel (ประตูสู่ความจริง) */}
                {activePanel === "final" && (
                    <div className="absolute inset-0 bg-black z-30 flex flex-col p-6 overflow-hidden">
                        <h2 className="text-red-700 font-black text-xl mb-2 tracking-widest uppercase text-center mt-4">
                            ประตูสู่ความจริง
                        </h2>
                        <div className="text-sm text-zinc-400 mb-4 bg-zinc-950 p-4 rounded-lg border border-zinc-900 w-full flex-none italic leading-relaxed">
                            คุณมาถึงแก่นกลางของยาน...{" "}
                            <strong>The Artifact</strong> เต้นตุบๆ
                            อยู่เบื้องหน้า ทางเลือกสุดท้ายของคุณคืออะไร?
                            {!Object.values(endingScores).some(
                                (score) => score >= 3,
                            ) && (
                                <>
                                    <br />
                                    <br />
                                    <span className="text-red-600 font-bold animate-pulse text-xs">
                                        ...ระบบไม่พบทางรอดที่เหมาะสม...
                                        กำลังรีเซ็ตความทรงจำ...
                                    </span>
                                </>
                            )}
                        </div>
                        <div className="flex-1 w-full flex flex-col gap-2 overflow-y-auto pb-4 hide-scroll">
                            {[
                                { id: 1, name: "หลบหนีไปจากที่นี่" },
                                { id: 2, name: "แฮ็กเชื่อมต่อควบคุมมัน" },
                                { id: 3, name: "ระเบิดทิ้งให้หมดสิ้น" },
                                { id: 4, name: "นำมันกลับไปทำภารกิจ" },
                                { id: 5, name: "ยอมรับมันเข้าสู่ร่างกาย" },
                            ].map((end) => {
                                const isUnlocked = endingScores[end.id] >= 3;
                                if (isUnlocked) {
                                    return (
                                        <button
                                            key={end.id}
                                            onClick={() =>
                                                navigate(`/ending/${end.id}`)
                                            }
                                            className="w-full bg-zinc-900 border border-zinc-700 hover:border-zinc-400 p-4 rounded-lg text-left transition"
                                        >
                                            <div className="text-zinc-300 font-black text-sm uppercase">
                                                {end.name}
                                            </div>
                                            <div className="text-[9px] text-zinc-500 mt-1">
                                                [ ปลดล็อก ]
                                            </div>
                                        </button>
                                    );
                                } else {
                                    return (
                                        <button
                                            key={end.id}
                                            className="w-full bg-black border border-zinc-900 p-4 rounded-lg text-left opacity-30 cursor-not-allowed"
                                        >
                                            <div className="text-zinc-600 font-black text-sm uppercase">
                                                {end.name}
                                            </div>
                                            <div className="text-[9px] text-zinc-800 mt-1">
                                                [ เส้นทางนี้ถูกปิดตาย ]
                                            </div>
                                        </button>
                                    );
                                }
                            })}
                        </div>
                    </div>
                )}
            </main>

            {/* Action Bar (Footer Controls) */}
            {!["perk", "quest", "consequence", "final"].includes(
                activePanel,
            ) && (
                <div className="p-4 bg-black border-t border-zinc-900 flex-none z-10 relative">
                    {/* Combat Actions */}
                    {activePanel === "enemy" ? (
                        <div className="grid grid-cols-2 gap-3">
                            <button
                                onClick={() => handleCombatAction("attack")}
                                className="bg-zinc-950 hover:bg-zinc-900 text-zinc-400 py-3 border border-zinc-800 rounded-lg transition flex flex-col items-center"
                            >
                                <span className="text-base font-black tracking-wider text-red-500">
                                    โจมตี
                                </span>
                            </button>
                            <button
                                onClick={() => handleCombatAction("heal")}
                                className="bg-zinc-950 hover:bg-zinc-900 text-zinc-400 py-3 border border-zinc-800 rounded-lg transition flex flex-col items-center"
                            >
                                <span className="text-base font-black tracking-wider text-emerald-500">
                                    ปฐมพยาบาล
                                </span>
                                <span className="text-[9px] mt-1">
                                    -10 O₂ | +40 HP
                                </span>
                            </button>
                            <button
                                onClick={() => handleCombatAction("breathe")}
                                className="bg-zinc-950 hover:bg-zinc-900 text-zinc-400 py-3 border border-zinc-800 rounded-lg transition flex flex-col items-center"
                            >
                                <span className="text-base font-black tracking-wider text-blue-500">
                                    กรองอากาศ
                                </span>
                                <span className="text-[9px] mt-1">
                                    +25 O₂ | ข้ามเทิร์น
                                </span>
                            </button>
                            <button
                                onClick={() => handleCombatAction("flee")}
                                className="bg-zinc-950 hover:bg-zinc-900 text-zinc-400 py-3 border border-zinc-800 rounded-lg transition flex flex-col items-center"
                            >
                                <span className="text-base font-black tracking-wider text-yellow-600">
                                    หลบหนี
                                </span>
                                <span className="text-[9px] mt-1">
                                    -3 O₂ | เสี่ยงตาย
                                </span>
                            </button>
                        </div>
                    ) : (
                        /* Explore Actions */
                        <button
                            onClick={advancePhase}
                            className="w-full bg-zinc-950 hover:bg-zinc-900 text-zinc-400 font-black py-4 rounded-lg transition tracking-widest text-sm border border-zinc-800 shadow-[0_0_10px_rgba(0,0,0,0.5)] flex justify-center items-center gap-3"
                        >
                            <span>{btnContent.text}</span>
                            <span className="text-[10px] text-zinc-500 bg-black px-2 py-1 rounded border border-zinc-800">
                                {btnContent.cost}
                            </span>
                        </button>
                    )}
                </div>
            )}

            {/* Footer ของเกมดั้งเดิม */}
            <footer className="bg-black border-t border-zinc-950 p-2 flex justify-between items-center text-[9px] text-zinc-600 font-mono flex-none z-20">
                <p>U.S.S. SPACE CASTLE</p>
                <div>
                    <a href="https://www.yosong.dev">yosong.dev</a> |{" "}
                    <a href="https://github.com/weerayosong/febe-game">
                        Github
                    </a>
                </div>
            </footer>
        </div>
    );
}
