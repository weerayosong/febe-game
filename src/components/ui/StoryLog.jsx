import { useEffect, useRef } from "react";

export default function StoryLog({ logs }) {
    const logRef = useRef(null);

    useEffect(() => {
        if (logRef.current)
            logRef.current.scrollTop = logRef.current.scrollHeight;
    }, [logs]);

    return (
        <div
            ref={logRef}
            id="story-log"
            className="flex-1 bg-black p-4 overflow-y-auto text-sm sm:text-base leading-relaxed space-y-4 border border-zinc-900 rounded-lg shadow-inner"
        >
            {logs.map((log) => (
                <p
                    key={log.id}
                    className={log.style}
                    dangerouslySetInnerHTML={{ __html: log.msg }}
                />
            ))}
        </div>
    );
}
