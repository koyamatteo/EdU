// Supabase simulado - Ambiente exclusivo de testes //

import { createHmac } from "node:crypto";

const Origin = "https://edu-auth-test.invalid";
if (process.env.EDU_AUTH_TEST_MOCK !== "true" || process.env.SUPABASE_URL !== Origin || process.env.EDU_DATA_SOURCE !== "local" || process.env.EDU_AUTH_ENABLED !== "true") {
    throw new Error("O simulador de autenticação só pode ser usado no ambiente de testes isolado.");
}

const Id = "00000000-0000-4000-8000-000000000001";
const Email = "conta@example.invalid";
const User = { id: Id, aud: "authenticated", role: "authenticated", email: Email, email_confirmed_at: "2026-12-30T12:00:00Z", created_at: "2026-12-30T12:00:00Z", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: { display_name: "Conta de teste" }, identities: [] };
const Encode = Value => Buffer.from(JSON.stringify(Value)).toString("base64url");
function Session() {
    const Exp = Math.floor(Date.now() / 1000) + 3600;
    const Payload = Encode({ alg: "HS256", typ: "JWT" }) + "." + Encode({ sub: Id, aud: "authenticated", role: "authenticated", exp: Exp, iss: Origin + "/auth/v1", email: Email });
    const Signature = createHmac("sha256", "test-only-not-a-real-secret").update(Payload).digest("base64url");
    return { access_token: Payload + "." + Signature, refresh_token: "test-refresh-token", token_type: "bearer", expires_in: 3600, expires_at: Exp, user: User };
}
const Json = (Value, Status = 200) => Response.json(Value, { status: Status });
const OriginalFetch = globalThis.fetch.bind(globalThis);
globalThis.fetch = async function (Input, Init) {
    const Address = new URL(Input instanceof Request ? Input.url : Input instanceof URL ? Input.href : Input);
    if (Address.origin !== Origin) {
        if (Address.hostname.endsWith(".supabase.co") || Address.hostname.endsWith(".supabase.in")) throw new Error("Acesso remoto bloqueado no teste de autenticação.");
        return OriginalFetch(Input, Init);
    }
    const RequestData = new Request(Input, Init);
    const Method = RequestData.method;
    if (Address.pathname === "/auth/v1/token" && Method === "POST") {
        const Body = await RequestData.json();
        if (Address.searchParams.get("grant_type") === "password" && Body.email === Email && Body.password === "TesteEdU123") return Json(Session());
        return Json({ code: "invalid_credentials", msg: "Invalid login credentials" }, 400);
    }
    if (Address.pathname === "/auth/v1/verify" && Method === "POST") {
        const Body = await RequestData.json();
        if (Body.token_hash === "token-recuperacao-apenas-teste" && Body.type === "recovery") return Json(Session());
        return Json({ code: "otp_expired", msg: "Invalid token" }, 400);
    }
    if (Address.pathname === "/auth/v1/user" && (Method === "GET" || Method === "PUT")) {
        if (!RequestData.headers.get("authorization")?.startsWith("Bearer ey")) return Json({ msg: "Unauthorized" }, 401);
        return Json(User);
    }
    if (Address.pathname === "/rest/v1/user_profiles" && Method === "GET") return Json([{ user_id: Id, display_name: User.user_metadata.display_name }]);
    if (Address.pathname === "/auth/v1/logout" && Method === "POST") return new Response(null, { status: 204 });
    return Json({ msg: "Rota não implementada no simulador: " + Address.pathname }, 404);
};
