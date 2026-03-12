import { NextResponse } from "next/server";
import {
    generateCodeVerifier,
    generateCodeChallenge,
    SUPABASE_OAUTH_AUTHORIZE_URL,
} from "../../../utils/pkce";

export async function GET() {
    const clientId = process.env.SUPABASE_OAUTH_CLIENT_ID;
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    if (!clientId) {
        return NextResponse.json(
            { error: "SUPABASE_OAUTH_CLIENT_ID is not configured in .env.local" },
            { status: 500 }
        );
    }

    // Generate PKCE pair
    const codeVerifier = generateCodeVerifier();
    const codeChallenge = await generateCodeChallenge(codeVerifier);

    // Generate random state for CSRF protection
    const stateArray = new Uint8Array(16);
    crypto.getRandomValues(stateArray);
    const state = Array.from(stateArray, (b) => b.toString(16).padStart(2, "0")).join("");

    const redirectUri = `${appUrl}/api/auth/callback`;

    const authorizeUrl = new URL(SUPABASE_OAUTH_AUTHORIZE_URL);
    authorizeUrl.searchParams.set("client_id", clientId);
    authorizeUrl.searchParams.set("redirect_uri", redirectUri);
    authorizeUrl.searchParams.set("response_type", "code");
    authorizeUrl.searchParams.set("state", state);
    authorizeUrl.searchParams.set("code_challenge", codeChallenge);
    authorizeUrl.searchParams.set("code_challenge_method", "S256");


    // Store the verifier and state securely in HttpOnly cookies
    const response = NextResponse.redirect(authorizeUrl.toString());

    response.cookies.set("oauth_code_verifier", codeVerifier, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 10, // 10 minutes
        path: "/",
    });

    response.cookies.set("oauth_state", state, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 60 * 10,
        path: "/",
    });

    return response;
}
