/* eslint-disable @next/next/no-img-element */

// Dependências //

import type { ReactNode } from "react";

// Ícones //

export function ProfileIcon({ Name, ClassName = "Icon" }: { Name: string; ClassName?: string }) {
    return <img className={ClassName} src={"/Images/Icons/" + Name + ".svg"} alt="" />;
}

// Links //

export function ExternalLink({ Label, URL, Icon }: { Label: string; URL: string; Icon?: string }) {
    return <a className="External" href={URL}>{Icon && <ProfileIcon Name={Icon} />}{Label}<ProfileIcon Name="arrow-up-right" /></a>;
}

// Seções expansíveis //

type DisclosureProps = { Title: string; Subtitle?: string | null; Symbol?: string; Leading?: ReactNode; Expandable: boolean; children: ReactNode };

export function Disclosure({ Title, Subtitle, Symbol, Leading, Expandable, children }: DisclosureProps) {
    const Content = <>{Leading ?? (Symbol && <span className="Badge"><ProfileIcon Name={Symbol} /></span>)}<strong>{Title}</strong>{Subtitle && <span className="Subtitle">{Subtitle}</span>}</>;
    return Expandable
        ? <details className="Entry">
            <summary className="Row">{Content}<ProfileIcon Name="chevron-down" /></summary>
            <div className="Details">{children}</div>
        </details>
        : <div className="Entry"><div className="Row">{Content}</div></div>;
}
