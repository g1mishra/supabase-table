import { NextResponse } from "next/server";
import { getTokensFromRequest } from "../../utils/auth";

export async function GET(request: Request) {
    try {
        const url = request.headers.get("x-supabase-url");
        const tokens = getTokensFromRequest(request);

        if (!url) {
            return NextResponse.json({ error: "Missing Supabase URL in headers" }, { status: 400 });
        }

        if (!tokens?.access_token) {
            return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
        }

        // Extract project ref from URL
        const projectRef = url.split("://")[1]?.split(".")[0];
        if (!projectRef) {
            return NextResponse.json({ error: "Invalid Supabase URL" }, { status: 400 });
        }

        // Fetch the service_role key from Management API
        const keysRes = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/api-keys`, {
            headers: { Authorization: `Bearer ${tokens.access_token}` },
        });

        if (!keysRes.ok) throw new Error("Failed to fetch API keys");

        const keys = await keysRes.json();
        const serviceRoleKey = keys.find((k: any) => 
            k.name === "service_role" || k.tags === "service_role" || k.type === "service_role" || (k.name && k.name.includes("service_role"))
        );

        const key = serviceRoleKey?.api_key || serviceRoleKey?.key;
        if (!key) throw new Error("Service role key not found");

        // Fetch the OpenAPI spec from PostgREST to get list of tables and views
        const openApiUrl = `${url.replace(/\/$/, '')}/rest/v1/`;
        const res = await fetch(openApiUrl, {
            method: "GET",
            headers: {
                apikey: key,
                Authorization: `Bearer ${key}`
            }
        });

        if (!res.ok) {
            return NextResponse.json({ error: "Failed to fetch tables" }, { status: res.status });
        }

        const json = await res.json();
        const definitions = json.definitions || {};

        // Each key in definitions is typically a table or view
        // Let's extract them and build a simple array of table names
        const tables = Object.keys(definitions).map((tableName) => {
            const def = definitions[tableName];
            return {
                name: tableName,
                description: def.description || "",
                columns: def.properties ? Object.keys(def.properties).map(col => ({
                    name: col,
                    type: def.properties[col].type,
                    format: def.properties[col].format,
                    description: def.properties[col].description || ""
                })) : []
            };
        });

        return NextResponse.json({ tables });
    } catch (error: any) {
        console.error("Fetch tables error:", error);
        return NextResponse.json({ 
            error: error?.message || error?.details || "Internal server error",
            details: error?.details,
            hint: error?.hint
        }, { status: 500 });
    }
}
