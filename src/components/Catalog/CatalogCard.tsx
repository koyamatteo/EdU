/* eslint-disable @next/next/no-img-element */

// Dependências //

import { useState } from "react";
import type { CSSProperties, MouseEvent, PointerEvent } from "react";
import { ValidURL } from "@/features/extras/profile";
import { NormalizeText } from "@/features/extras/search";
import type { CatalogExtra } from "@/features/extras/schema";

// Ícones de contato //

const ChannelIcons: Record<string, string> = {
    Instagram: "brand-instagram", YouTube: "brand-youtube", Spotify: "brand-spotify",
    Website: "world", LinkedIn: "brand-linkedin"
};

// Card //

type Props = {
    Extra: CatalogExtra; Index: number; Open: boolean; AnotherOpen: boolean;
    ActiveAreas: string[]; ToggleArea: (Area: string) => void;
    Toggle: () => void; Hover: (Event: PointerEvent<HTMLElement>) => void;
    Leave: () => void; Enter: () => void; Pin: () => void;
    Save: (Event: MouseEvent<HTMLAnchorElement>) => void;
};

export default function CatalogCard({ Extra, Index, Open, AnotherOpen, ActiveAreas, ToggleArea, Toggle, Hover, Leave, Enter, Pin, Save }: Props) {
    // Identidade e contatos //

    const [LogoFailed, SetLogoFailed] = useState(false);
    const Initials = Extra.Name.trim().split(/\s+/).slice(0, 2).map(Word => Word[0]).join("").toUpperCase();
    const PreviewId = "CardPreview-" + Extra.Id;
    const TitleId = PreviewId + "-title";
    const ProfileURL = "/extras/" + encodeURIComponent(Extra.Slug);
    const Contacts = (Extra.Contacts ?? []).filter(Contact => Contact?.Featured && Object.hasOwn(ChannelIcons, Contact.Type) && ValidURL(Contact.URL)).slice(0, 3);

    return (
        <article className="ExtraCard CompactCard" data-extra-id={Extra.Id}>
            {/* Card compacto */}

            <h3 className="CardOverview">
                <span className="CardHeader" onPointerMove={Hover} onPointerLeave={Leave}>
                    {Extra.Logo && !LogoFailed
                        ? <img className="CardLogo" alt="" loading="lazy" src={"/Images/" + Extra.Logo} onError={() => SetLogoFailed(true)} />
                        : <span className="CardLogo CardInitials" aria-hidden="true">{Initials}</span>}
                    <span className="CardInstitute">{(Extra.Institute ?? []).join(" · ")}</span>
                    <span className="CardIdentity">
                        <a className="CardTitle" href={ProfileURL} onClick={Save}>{Extra.Name}</a>
                        {Extra.Category && <span className="CardCategory">{Extra.Category}</span>}
                    </span>
                    <button type="button" className="CardChevronRight" aria-label={"Prévia de " + Extra.Name} data-tooltip={Open ? "Fechar prévia" : "Abrir prévia"} aria-expanded={Open} aria-controls={PreviewId} onClick={Toggle}>
                        <span aria-hidden="true">›</span>
                    </button>
                </span>
            </h3>

            {/* Card expandido */}

            <div className="CardPreview" id={PreviewId} style={{ "--CardIndex": Index } as CSSProperties} role="region" aria-labelledby={TitleId} hidden={!Open} inert={!Open} data-skip-close={AnotherOpen && !Open ? "true" : undefined} onFocusCapture={Pin}>
                <div className="CardPreviewInner" onPointerEnter={Enter} onPointerLeave={Leave}>
                    <div className="CardDetails">
                        <div className="CardInfo">
                            <h4 id={TitleId}>{Extra.Name}</h4>
                            {Extra.Description && <p>{Extra.Description}</p>}
                            {(Extra.Areas ?? []).length > 0 && <ul className="CardAreas" aria-label={"Áreas de atuação de " + Extra.Name}>{(Extra.Areas ?? []).map((Area, Index) => <li key={Area + Index}>
                                <button type="button" aria-pressed={ActiveAreas.some(Active => NormalizeText(Active) === NormalizeText(Area))}
                                    aria-label={"Filtrar por área: " + Area} onClick={() => ToggleArea(Area)}>{Area}</button>
                            </li>)}</ul>}
                        </div>
                        <div className="CardFooter">
                            <a className="ProfileLink" href={ProfileURL} aria-label={"Ver perfil de " + Extra.Name} onClick={Save}>Ver perfil</a>
                            {Contacts.length > 0 && <div className="CardChannels">{Contacts.map((Contact, Index) => <a key={Contact.URL + Index} href={Contact.URL} data-tooltip={Contact.Name || Contact.Type} data-tooltip-placement="top" aria-label={(Contact.Name || Contact.Type) + " — " + Extra.Name}>
                                <img className="ChannelIcon" src={"/Images/Icons/" + ChannelIcons[Contact.Type] + ".svg"} alt="" width={20} height={20} />
                            </a>)}</div>}
                        </div>
                    </div>
                </div>
            </div>
        </article>
    );
}
