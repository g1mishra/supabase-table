import { NextResponse } from "next/server";
import { getTokensFromRequest } from "../../utils/auth";

export async function GET(request: Request) {
  const tokens = getTokensFromRequest(request);

  if (!tokens?.access_token) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  try {
    // 1. List all projects using the Management API (v1)
    const projectsRes = await fetch("https://api.supabase.com/v1/projects", {
      headers: {
        Authorization: `Bearer ${tokens.access_token}`,
        "Content-Type": "application/json",
      },
    });

    if (!projectsRes.ok) {
      const text = await projectsRes.text();
      console.error("Failed to list projects:", text);
      return NextResponse.json(
        { error: "Failed to fetch projects from Supabase" },
        { status: projectsRes.status },
      );
    }

    const projectsList = (await projectsRes.json()) as Array<{ ref: string; name: string; region: string }>;

    // 2. For each project, fetch the API keys to get the anon key
    // We do this in parallel for speed
    const projects = await Promise.all(
      projectsList.map(async (p) => {
        const ref = p.ref;
        try {
          const keysRes = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, {
            headers: {
              Authorization: `Bearer ${tokens.access_token}`,
            },
          });

          let anon_key = "";
          let service_role_key = "";
          if (keysRes.ok) {
            const keys = (await keysRes.json()) as Array<{ name?: string; tags?: string; type?: string; api_key?: string; key?: string }>;
            
            const anonKey = keys.find(
              (k) =>
                k.name === "anon" ||
                k.tags === "anon" ||
                k.type === "anon" ||
                (k.name && k.name.includes("anon")),
            );
            anon_key = anonKey?.api_key || anonKey?.key || "";

            const serviceRoleKey = keys.find(
              (k) =>
                k.name === "service_role" ||
                k.tags === "service_role" ||
                k.type === "service_role" ||
                (k.name && k.name.includes("service_role")),
            );
            service_role_key = serviceRoleKey?.api_key || serviceRoleKey?.key || "";
          }

          return {
            id: ref,
            name: p.name,
            region: p.region,
            anon_key,
            service_role_key,
            url: `https://${ref}.supabase.co`,
          };
        } catch {
          return {
            id: ref,
            name: p.name,
            region: p.region,
            anon_key: "",
            service_role_key: "",
            url: `https://${ref}.supabase.co`,
          };
        }
      }),
    );

    return NextResponse.json({ projects });
  } catch (err: any) {
    console.error("List projects error:", err);
    return NextResponse.json({ 
      error: err?.message || "Failed to fetch projects",
      details: err?.details,
      hint: err?.hint
    }, { status: 500 });
  }
}
