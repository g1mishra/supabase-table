import { NextResponse } from "next/server";

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { url, key } = body;

        if (!url || !key) {
            return NextResponse.json({ error: "Missing url or key" }, { status: 400 });
        }

        // To validate the connection, we can attempt to fetch the list of tables
        // from the Supabase REST API (PostgREST) schema endpoint.
        // However, sometimes information_schema isn't directly exposed by default 
        // depending on the project setup. A safer basic test is checking the auth
        // health or just querying a known endpoint with limit=0. But retrieving tables
        // is what we actually need for this app.
        // An alternative is querying the RPC or just doing a basic GET to the base REST URL.

        // Let's rely on standard fetch to the databaseREST URL with the api key
        const testUrl = `${url.replace(/\/$/, '')}/rest/v1/?apikey=${key}`;
        const testRes = await fetch(testUrl, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${key}`,
            }
        });

        if (!testRes.ok) {
            // if it's a 4xx or 5xx it implies an error
            const text = await testRes.text();
            console.error("Supabase validation failed", testRes.status, text);
            return NextResponse.json({ error: `Connection failed: ${testRes.statusText}` }, { status: 401 });
        }

        // Success
        return NextResponse.json({ success: true });

    } catch (error: unknown) {
        console.error("Connect route error:", error);
        return NextResponse.json({ error: error instanceof Error ? error.message : "Internal server error" }, { status: 500 });
    }
}
