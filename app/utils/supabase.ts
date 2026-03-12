import { createClient } from "@supabase/supabase-js";
import { getTokensFromRequest } from "./auth";

/**
 * Creates a Supabase client by fetching the service_role key 
 * from the Management API using the user's OAuth tokens.
 * This ensures the sensitive key never reaches the browser.
 */
export async function getSupabaseClient(request: Request) {
    const url = request.headers.get("x-supabase-url");
    const tokens = getTokensFromRequest(request);

    if (!url) {
        throw new Error("Missing x-supabase-url header");
    }

    if (!tokens?.access_token) {
        throw new Error("Not authenticated with Supabase");
    }

    // Extract project ref from URL (e.g., https://xyz.supabase.co -> xyz)
    const projectRef = url.split("://")[1]?.split(".")[0];
    if (!projectRef) {
        throw new Error("Invalid Supabase URL");
    }

    // Fetch the service_role key from Management API
    const keysRes = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/api-keys`, {
        headers: {
            Authorization: `Bearer ${tokens.access_token}`,
        },
    });

    if (!keysRes.ok) {
        throw new Error(`Failed to fetch API keys for project ${projectRef}`);
    }

    const keys = (await keysRes.json()) as Array<{ name?: string; tags?: string; type?: string; api_key?: string; key?: string }>;
    
    const serviceRoleKey = keys.find(
        (k) =>
            k.name === "service_role" ||
            k.tags === "service_role" ||
            k.type === "service_role" ||
            (k.name && k.name.includes("service_role")),
    );

    const key = serviceRoleKey?.api_key || serviceRoleKey?.key;

    if (!key) {
        throw new Error("Could not find service_role key for this project");
    }

    return createClient(url, key, {
        auth: { persistSession: false },
    });
}
