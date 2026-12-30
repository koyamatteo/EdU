/* eslint-disable @next/next/no-img-element */

// Dependências //

import { useState } from "react";
import type { MouseEvent, PointerEvent } from "react";
import type { CatalogExtra } from "@/features/extras/schema";

// Ícones de contato //

const ChannelIcons: Record<string, string> = {
    Instagram: "brand-instagram", YouTube: "brand-youtube", Spotify: "brand-spotify",
    Website: "world", LinkedIn: "brand-linkedin"
};

// Card //

type Props = {
    Extra: CatalogExtra; Open: boolean;
    Toggle: () => void; Hover: (Event: PointerEvent<HTMLElement>) => void;
    Leave: () => void; Enter: () => void; Pin: () => void;
    Save: (Event: MouseEvent<HTMLAnchorElement>) => void;
};

export default function CatalogCard({ Extra, Open, Toggle, Hover, Leave, Enter, Pin, Save }: Props) {
    // Identidade e contatos //

    const [LogoFailed, SetLogoFailed] = useState(false);
    const Initials = Extra.Name.trim().split(/\s+/).slice(0, 2).map(Word => Word[0]).join("").toUpperCase();
    const PreviewId = "CardPreview-" + Extra.Id;
    const ProfileURL = "/legacy/html/Profile.html?slug=" + encodeURIComponent(Extra.Slug) + "&catalog=react";
    const Contacts = Extra.Contacts.filter(Contact => Contact.Featured && Object.hasOwn(ChannelIcons, Contact.Type) && /^https?:\/\//.test(Contact.URL)).slice(0, 3);

    return (
        <article className="ExtraCard CompactCard" data-extra-id={Extra.Id}>
            {/* Card compacto */}

            <h3 className="CardOverview">
                <span className="CardHeader" onPointerMove={Hover} onPointerLeave={Leave}>
                    {Extra.Logo && !LogoFailed
                        ? <img className="CardLogo" alt="" loading="lazy" src={"/legacy/Images/" + Extra.Logo} onError={() => SetLogoFailed(true)} />
                        : <span className="CardLogo CardInitials" aria-hidden="true">{Initials}</span>}
                    <span className="CardInstitute">{Extra.Institute.join(" · ")}</span>
                    <span className="CardIdentity">
                        <a className="CardTitle" href={ProfileURL} onClick={Save}>{Extra.Name}</a>
                        <span className="CardCategory">{Extra.Category}</span>
                    </span>
                    <button type="button" className="CardChevronRight" aria-label={"Prévia de " + Extra.Name} aria-expanded={Open} aria-controls={PreviewId} onClick={Toggle}>
                        <span aria-hidden="true">›</span>
                    </button>
                </span>
            </h3>

            {/* Card expandido */}

            <div className="CardPreview" id={PreviewId} hidden={!Open} onPointerEnter={Enter} onPointerLeave={Leave} onFocusCapture={Pin}>
                <div className="CardDetails">
                    <div className="CardInfo">
                        <h4>{Extra.Name}</h4>
                        <p>{Extra.Description}</p>
                        {Extra.Areas.length > 0 && <ul className="CardAreas">{Extra.Areas.map((Area, Index) => <li key={Area + Index}>{Area}</li>)}</ul>}
                        <a className="ProfileLink" href={ProfileURL} aria-label={"Ver perfil de " + Extra.Name} onClick={Save}>Ver perfil</a>
                    </div>
                    {Contacts.length > 0 && <div className="CardChannels">{Contacts.map((Contact, Index) => <a key={Contact.URL + Index} href={Contact.URL} title={Contact.Name}>
                        <img className="ChannelIcon" src={"/legacy/Images/Icons/" + ChannelIcons[Contact.Type] + ".svg"} alt={Contact.Name} width={20} height={20} />
                    </a>)}</div>}
                </div>
            </div>
        </article>
    );
}
