/* eslint-disable */
import { useState, useCallback, useEffect, useRef } from "react";
import * as GAME_DATA from "../data/gameData";

export function useGameEngine() {
    const [player, setPlayer] = useState({
        hp: 120,
        maxHp: 120,
        o2: 120,
        maxO2: 120,
        attack: 25,
        def: 2,
        crit: 5,
        luck: 0,
        sector: 1,
        phase: 1,
        secondChance: 1,
    });

    const [logs, setLogs] = useState([]);
    const [currentEnemy, setCurrentEnemy] = useState(null);
    const [activePanel, setActivePanel] = useState(null);
    const [activeQuest, setActiveQuest] = useState(null);
    const [consequences, setConsequences] = useState([]);
    const [endingScores, setEndingScores] = useState({
        1: 0,
        2: 0,
        3: 0,
        4: 0,
        5: 0,
    });

    const [isLimbo, setIsLimbo] = useState(false);
    const [currentPerks, setCurrentPerks] = useState([]);

    const introStarted = useRef(false);
    const [isIntroPlaying, setIsIntroPlaying] = useState(true);
    const [visibleConsequences, setVisibleConsequences] = useState([]);
    const [showConsequenceBtn, setShowConsequenceBtn] = useState(false);

    const addLog = useCallback((msg, style = "text-zinc-500") => {
        setLogs((prev) => [
            ...prev,
            { id: Date.now() + Math.random(), msg, style },
        ]);
    }, []);

    const addDialog = useCallback(
        (speaker, msg) => {
            let speakerColor =
                speaker === "Cpt. Pika"
                    ? "text-red-500"
                    : speaker === "system"
                      ? "text-zinc-500"
                      : "text-blue-400";
            if (speaker === "system") {
                addLog(`> ${msg}`, `${speakerColor} italic text-xs mb-1`);
            } else {
                addLog(
                    `<span class="${speakerColor} font-black mr-2 text-[13px]">${speaker}:</span><span class="italic text-zinc-300 text-sm">${msg}</span>`,
                    "text-zinc-300",
                );
            }
        },
        [addLog],
    );

    useEffect(() => {
        if (!introStarted.current && logs.length === 0) {
            introStarted.current = true;
            let delay = 0;
            const totalLines = GAME_DATA.introDialogue.length;
            GAME_DATA.introDialogue.forEach((line, index) => {
                setTimeout(() => {
                    addDialog(line.speaker, line.text);
                    if (index === totalLines - 1) {
                        setIsIntroPlaying(false);
                    }
                }, delay);
                delay += 2500;
            });
        }
    }, []);

    useEffect(() => {
        if (activePanel === "consequence" && consequences.length > 0) {
            setVisibleConsequences([]);
            setShowConsequenceBtn(false);

            let timeouts = [];
            let delay = 500;

            consequences.forEach((textLine, index) => {
                timeouts.push(
                    setTimeout(() => {
                        setVisibleConsequences((prev) => [...prev, textLine]);

                        if (index === consequences.length - 1) {
                            timeouts.push(
                                setTimeout(() => {
                                    setShowConsequenceBtn(true);
                                }, 2000),
                            );
                        }
                    }, delay),
                );
                delay += 2500;
            });

            return () => timeouts.forEach(clearTimeout);
        }
    }, [activePanel, consequences]);

    // --- ระบบ Combat ---
    const handleCombatAction = (type) => {
        if (player.hp <= 0) return;
        let newPlayer = { ...player };

        if (type === "attack") {
            const isCrit = Math.random() * 100 < newPlayer.crit;
            let damage =
                newPlayer.attack +
                Math.floor(Math.random() * newPlayer.luck * 2);
            if (isCrit) {
                damage *= 2;
                addLog("> คริติคอลฮิต!!", "text-yellow-500 font-black text-lg");
            }

            const finalDmg = Math.max(1, Math.floor(damage - currentEnemy.def));

            setCurrentEnemy((prev) => {
                const nextHp = prev.hp - finalDmg;
                addLog(
                    `> ยิงพลาสมา สร้างดาเมจ <span class="text-zinc-300 font-bold">${finalDmg}</span>`,
                );
                if (nextHp <= 0) {
                    handleWinBattle(newPlayer);
                    return null;
                } else {
                    handleEnemyTurn(newPlayer, { ...prev, hp: nextHp });
                    return { ...prev, hp: nextHp };
                }
            });
        } else if (type === "heal") {
            if (newPlayer.o2 >= 10) {
                newPlayer.o2 -= 10;
                newPlayer.hp = Math.min(newPlayer.maxHp, newPlayer.hp + 40);
                addLog(
                    `> [ ปฐมพยาบาล +40 HP ]`,
                    "text-emerald-500 font-bold text-[10px]",
                );
                handleEnemyTurn(newPlayer, currentEnemy);
            } else {
                addLog("> 出 ออกซิเจนไม่พอ!", "text-red-600 font-bold");
            }
        } else if (type === "breathe") {
            newPlayer.o2 = Math.min(newPlayer.maxO2, newPlayer.o2 + 25);
            addLog(
                `> [ สูบอากาศ +25 O<sub>2</sub> ]`,
                "text-blue-500 font-bold text-[10px]",
            );
            handleEnemyTurn(newPlayer, currentEnemy);
        } else if (type === "flee") {
            newPlayer.o2 -= 3;
            if (newPlayer.o2 <= 0) {
                handleDeath("ออกซิเจนหมด", { ...newPlayer, o2: 0 });
                return;
            }
            let escapeChance = 70 + newPlayer.luck * 2 - currentEnemy.atk;
            if (
                Math.random() * 100 <
                Math.max(20, Math.min(95, escapeChance))
            ) {
                addLog(`> วิ่งหนีรอดตัวไปได้!`, "text-zinc-500");
                setCurrentEnemy(null);
                newPlayer.phase = 3;
                setActivePanel(null);
            } else {
                addLog(`> หนีไม่พ้น! มันดักหน้าไว้!`, "text-red-600");
                handleEnemyTurn(newPlayer, currentEnemy);
            }
        }

        setPlayer(newPlayer);
    };

    const handleEnemyTurn = (currentPlayer, enemy) => {
        setTimeout(() => {
            let dmg = Math.max(1, enemy.atk - currentPlayer.def);
            const nextHp = currentPlayer.hp - dmg;
            addLog(
                `> ${enemy.name} โจมตี! (โดนดาเมจ <span class="text-red-500 font-bold">${dmg}</span>)`,
                "text-zinc-400",
            );

            if (nextHp <= 0) {
                handleDeath("ทนพิษบาดแผลไม่ไหว", { ...currentPlayer, hp: 0 });
            } else {
                setPlayer((prev) => ({ ...prev, hp: nextHp }));
            }
        }, 600);
    };

    const handleWinBattle = (currentPlayer) => {
        addLog(`> ศัตรูสิ้นใจจมกองเลือด`, "text-zinc-600");
        addDialog("Cpt. Pika", "(เคลียร์พื้นที่สำเร็จ...)");

        let nextO2 = Math.min(currentPlayer.maxO2, currentPlayer.o2 + 5);
        addLog(
            `[ ฟื้นฟูพื้นฐานหลังปะทะ: +5 O<sub>2</sub> ]`,
            "text-blue-400 font-bold text-xs",
        );

        if (Math.random() > 0.4) {
            let scavenged = Math.floor(Math.random() * 10) + 10;
            nextO2 = Math.min(currentPlayer.maxO2, nextO2 + scavenged);
            addLog(
                `[ พบถัง O<sub>2</sub> จากศพแถวนี้: +${scavenged} O<sub>2</sub> ]`,
                "text-blue-400 font-bold text-xs",
            );
        }

        setPlayer({ ...currentPlayer, o2: nextO2, phase: 3 });
        setActivePanel(null);
    };

    const handleDeath = (reason, finalPlayerState) => {
        if (finalPlayerState.secondChance > 0) {
            setPlayer({
                ...finalPlayerState,
                secondChance: 0,
                hp: finalPlayerState.maxHp,
                o2: finalPlayerState.maxO2,
            });
            setIsLimbo(true);
            setActivePanel("limbo");
            addLog(
                `> [ สัญญาณชีพจรดับลง: ${reason} ]`,
                "text-red-800 font-black text-xl mt-4",
            );
            addLog(
                `> ...แต่มีบางสิ่งปฏิเสธที่จะปล่อยคุณไป`,
                "text-yellow-600 font-bold text-lg italic mt-2 animate-pulse",
            );
            setTimeout(() => {
                setActiveQuest(GAME_DATA.secondChanceQuest);
                setActivePanel("quest");
            }, 2500);
        } else {
            addLog(
                `> [ สัญญาณชีพจรขาดหาย: ${reason} ]`,
                "text-red-800 font-black text-xl mt-4",
            );
            addDialog("Lieutenant", "ผู้กอง!! ได้ยินไหม!! ไม่นะ!! ...");
            setTimeout(() => {
                alert(
                    `ภารกิจล้มเหลว\nคุณเสียชีวิตที่เซกเตอร์: ${finalPlayerState.sector}`,
                );
                window.location.replace("/");
            }, 2000);
        }
    };

    const advancePhase = () => {
        if (player.sector === 13) {
            if (player.phase === 1) {
                setActiveQuest(GAME_DATA.quest13_1);
                setActivePanel("quest");
            } else if (player.phase === 2) {
                setActiveQuest(GAME_DATA.quest13_2);
                setActivePanel("quest");
            } else if (player.phase === 3) showFinalChoices();
            return;
        }

        if (player.phase === 1) {
            let newO2 = player.o2 - 3;
            if (newO2 <= 0) {
                handleDeath("ขาดออกซิเจนตาย", { ...player, o2: 0 });
                return;
            }

            let event =
                GAME_DATA.exploreEvents[
                    Math.floor(Math.random() * GAME_DATA.exploreEvents.length)
                ];
            addLog(`> ${event.msg}`, "text-zinc-500 italic");

            let nextPlayer = { ...player, o2: newO2, phase: 2 };

            if (event.o2 !== 0) {
                nextPlayer.o2 = Math.min(
                    player.maxO2,
                    nextPlayer.o2 + event.o2,
                );
                let color = event.o2 > 0 ? "text-blue-500" : "text-red-500";
                addLog(
                    `[ O<sub>2</sub> ${event.o2 > 0 ? "+" + event.o2 : event.o2} ]`,
                    `${color} text-[10px]`,
                );
            }
            if (event.hp !== 0) {
                nextPlayer.hp = Math.min(player.maxHp, player.hp + event.hp);
                addLog(`[ HP +${event.hp} ]`, `text-emerald-500 text-[10px]`);
            }
            setPlayer(nextPlayer);
        } else if (player.phase === 2) {
            let newO2 = player.o2 - 2;
            if (newO2 <= 0) {
                handleDeath("ขาดออกซิเจนตาย", { ...player, o2: 0 });
                return;
            }

            setPlayer({ ...player, o2: newO2 });
            spawnEnemy();
        } else if (player.phase === 3) {
            const shuffledPerks = [...GAME_DATA.perks]
                .sort(() => 0.5 - Math.random())
                .slice(0, 4);
            setCurrentPerks(shuffledPerks);
            setActivePanel("perk");
        }
    };

    const spawnEnemy = () => {
        const enemyIndex = Math.min(
            player.sector - 1,
            GAME_DATA.orderedEnemies.length - 1,
        );
        const baseEnemy = GAME_DATA.orderedEnemies[enemyIndex];
        setCurrentEnemy({ ...baseEnemy, maxHp: baseEnemy.hp });
        setActivePanel("enemy");
        addLog(
            `> --- พบสิ่งมีชีวิตกลายพันธุ์ ---`,
            "text-red-600 font-black mt-3",
        );
        addDialog("Lieutenant", `สแกนเนอร์เตือนภัยระดับสูงสุด! เตรียมปะทะ!`);
    };

    const checkEndOfSector = () => {
        if (player.sector === 13) {
            showFinalChoices();
        } else if (player.sector % 2 === 0) {
            const qIndex = player.sector / 2 - 1;
            setActiveQuest(GAME_DATA.quests[qIndex] || GAME_DATA.quests[0]);
            setActivePanel("quest");
        } else {
            proceedNextSector();
        }
    };

    const proceedNextSector = () => {
        setPlayer((prev) => ({ ...prev, sector: prev.sector + 1, phase: 1 }));
        addLog(
            `--- เข้าสู่เซกเตอร์ที่ ${player.sector + 1} ---`,
            "text-zinc-600 mt-4 text-xs tracking-widest",
        );
    };

    const handleFinishConsequence = () => {
        setActivePanel(null);
        if (isLimbo) {
            setIsLimbo(false);
            setPlayer((p) => ({ ...p, phase: 1 }));
            addLog(
                `> [ จิตวิญญาณกลับคืนสู่ร่าง... คุณยังต้องเผชิญหน้ากับเซกเตอร์ที่ ${player.sector} ต่อไป ]`,
                "text-zinc-500 mt-4 text-xs tracking-widest italic",
            );
        } else if (player.sector === 13) {
            setPlayer((p) => ({ ...p, phase: p.phase + 1 }));
        } else {
            proceedNextSector();
        }
    };

    const showFinalChoices = () => {
        setActivePanel("final");
    };

    return {
        player,
        setPlayer,
        logs,
        activePanel,
        setActivePanel,
        currentEnemy,
        setCurrentEnemy,
        currentPerks,
        addLog,
        addDialog,
        handleCombatAction,
        advancePhase,
        activeQuest,
        setActiveQuest,
        consequences,
        setConsequences,
        endingScores,
        setEndingScores,
        checkEndOfSector,
        proceedNextSector,
        handleFinishConsequence,
        isIntroPlaying,
        visibleConsequences,
        showConsequenceBtn,
    };
}
