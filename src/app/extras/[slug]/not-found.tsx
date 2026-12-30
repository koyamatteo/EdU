// Dependências //

import Link from "next/link";
import "@/styles/Profile.css";

// Perfil não encontrado //

export default function MissingProfile() {
    return (
        <div className="EduProfile" id="Inicio">
            <header className="SiteHeader">
                <div className="Wrap HeaderContent">
                    <Link className="Wordmark" href="/explorar">EdU</Link>
                </div>
            </header>
            <main className="Wrap" id="Perfil">
                <section id="Missing">
                    <h1>Extra não encontrada</h1>
                    <p>Confira o endereço ou procure a organização no catálogo.</p>
                    <Link className="Primary" href="/explorar">Explorar Extras</Link>
                </section>
            </main>
        </div>
    );
}
