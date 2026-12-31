// Dependências //

import { GetAuthConfiguration } from "@/lib/supabase/config";
import { redirect } from "next/navigation";
import { GetAccountView, GetRecoveryUser } from "@/lib/supabase/account";
import { ConfirmSchema, GetAccountReturn, GetAuthPageURL, GetAuthSiteURL } from "@/features/accounts/validation";
import AuthFrame from "./AuthFrame";
import AuthForm, { type AuthMode } from "./AuthForm";

// Textos //

const Titles = {
    login: "Entrar no EdU", register: "Criar conta", recover: "Recuperar senha",
    reset: "Redefinir senha", confirm: "Confirmar e-mail"
};

// Rota //

export type AuthSearch = Promise<{ [Key: string]: string | string[] | undefined }>;

export default async function AuthScreen({ Mode, Search }: { Mode: AuthMode; Search: AuthSearch }) {
    const Query = await Search;
    const Next = GetAccountReturn(Query.next);
    const Enabled = Boolean(GetAuthConfiguration() && GetAuthSiteURL());
    if (Enabled && (Mode === "login" || Mode === "register") && await GetAccountView()) redirect(Next);
    const Confirm = ConfirmSchema.safeParse({ Token: Query.token_hash, Type: Query.type });
    const InvalidConfirmation = Mode === "confirm" && !Confirm.success;
    const InvalidRecovery = Mode === "reset" && Enabled && !(await GetRecoveryUser());
    const Title = Mode === "confirm" && Confirm.success && Confirm.data.Type === "recovery" ? "Confirmar recuperação" : Titles[Mode];

    return <AuthFrame Next={Next}>
        <h1>{Title}</h1>
        {Mode === "login" && Query.redefinida === "1" && <p className="AuthNotice Success">Senha redefinida. Entre com sua nova senha.</p>}
        {InvalidConfirmation || InvalidRecovery
            ? <><p className="AuthNotice Error">O link é inválido ou expirou.</p><a className="AuthSmallLink" href={GetAuthPageURL("/recuperar-senha", Next)}>Recuperar senha</a><div className="AuthAlternative"><a href={GetAuthPageURL("/entrar", Next)}>Voltar para entrar</a></div></>
            : <>
                {Mode === "confirm" && <p className="AuthDescription">Continue somente se você solicitou esta operação.</p>}
                <AuthForm Mode={Mode} Enabled={Enabled} Next={Next} Token={Confirm.success ? Confirm.data.Token : undefined}
                    ConfirmType={Confirm.success ? Confirm.data.Type : undefined} />
            </>}
    </AuthFrame>;
}
