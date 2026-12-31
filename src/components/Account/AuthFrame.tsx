"use client";

// Dependências //

import { useEffect, useState, type ReactNode } from "react";

// Tema //

export default function AuthFrame({ Next, children }: { Next: string; children: ReactNode }) {
    const [Dark, SetDark] = useState(false);
    useEffect(() => {
        const System = matchMedia("(prefers-color-scheme: dark)");
        function ReadTheme() {
            let Theme = "Auto";
            try { Theme = localStorage.getItem("EdU:Theme") ?? "Auto"; } catch {}
            SetDark(Theme === "Dark" || (Theme === "Auto" && System.matches));
        }
        const Frame = requestAnimationFrame(ReadTheme);
        System.addEventListener("change", ReadTheme);
        return () => { cancelAnimationFrame(Frame); System.removeEventListener("change", ReadTheme); };
    }, []);

    return <div className={"EduAuth" + (Dark ? " Dark" : "")}>
        <header className="AuthHeader">
            <a href="/explorar" className="AuthWordmark" aria-label="EdU">EdU</a>
            <a href={Next} className="AuthBack">Voltar ao EdU</a>
        </header>
        <main className="AuthMain">
            <section className="AuthPanel">{children}</section>
        </main>
    </div>;
}
