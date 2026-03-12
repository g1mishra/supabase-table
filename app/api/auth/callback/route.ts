import { NextResponse } from "next/server";
import { SUPABASE_OAUTH_TOKEN_URL } from "../../../utils/pkce";

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code");
    const state = searchParams.get("state");
    const error = searchParams.get("error");
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    if (error) {
        return NextResponse.redirect(`${appUrl}/?error=${encodeURIComponent(error)}`);
    }

    if (!code) {
        return NextResponse.redirect(`${appUrl}/?error=missing_code`);
    }

    const cookieHeader = request.headers.get("cookie") || "";
    const codeVerifier = getCookie(cookieHeader, "oauth_code_verifier");
    const savedState = getCookie(cookieHeader, "oauth_state");

    if (!savedState || savedState !== state) {
        return NextResponse.redirect(`${appUrl}/?error=state_mismatch`);
    }

    if (!codeVerifier) {
        return NextResponse.redirect(`${appUrl}/?error=missing_verifier`);
    }

    const clientId = process.env.SUPABASE_OAUTH_CLIENT_ID!;
    const clientSecret = process.env.SUPABASE_OAUTH_CLIENT_SECRET!;
    const redirectUri = `${appUrl}/api/auth/callback`;

    try {
        const tokenBody = new URLSearchParams({
            grant_type: "authorization_code",
            code,
            redirect_uri: redirectUri,
            code_verifier: codeVerifier,
        }).toString();

        const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");

        const tokenRes = await fetch(SUPABASE_OAUTH_TOKEN_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded",
                Accept: "application/json",
                Authorization: `Basic ${basicAuth}`,
            },
            body: tokenBody,
        });

        const status = tokenRes.status;
        const text = await tokenRes.text();

        if (status < 200 || status >= 300) {
            console.error("[OAuth Callback] Token exchange failed (HTTP", status, "):", text);
            return NextResponse.redirect(
                `${appUrl}/?error=token_exchange_failed&detail=${encodeURIComponent(text.slice(0, 100))}`
            );
        }

        const tokens = JSON.parse(text) as {
            access_token: string;
            refresh_token: string;
            expires_in: number;
        };

        const tokenPayload = Buffer.from(
            JSON.stringify({
                access_token: tokens.access_token,
                refresh_token: tokens.refresh_token,
                expires_at: Date.now() + tokens.expires_in * 1000,
            })
        ).toString("base64");

        const response = NextResponse.redirect(`${appUrl}/dashboard`);

        response.cookies.set("sb_tokens", tokenPayload, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: "/",
        });

        response.cookies.delete("oauth_code_verifier");
        response.cookies.delete("oauth_state");

        return response;
    } catch (err: unknown) {
        console.error("[OAuth Callback] Error:", err);
        return NextResponse.redirect(`${appUrl}/?error=server_error`);
    }
}

function getCookie(cookieHeader: string, name: string): string | null {
    const match = cookieHeader
        .split(";")
        .map((c) => c.trim())
        .find((c) => c.startsWith(`${name}=`));
    return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}