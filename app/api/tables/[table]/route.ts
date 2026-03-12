import { NextResponse } from "next/server";
import { getSupabaseClient } from "../../../utils/supabase";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ table: string }> }
) {
    try {
        const supabase = await getSupabaseClient(request);

        const { searchParams } = new URL(request.url);
        const page = parseInt(searchParams.get("page") || "1");
        const pageSize = parseInt(searchParams.get("pageSize") || "50");
        const sortCol = searchParams.get("sortCol");
        const sortAsc = searchParams.get("sortAsc") === "true";

        const from = (page - 1) * pageSize;
        const to = from + pageSize - 1;

        // Await params object for Next.js 15+
        const paramsResolved = await params;
        const tableName = paramsResolved.table;

        // Fetch total count and paginated data
        let query = supabase.from(tableName).select("*", { count: "exact" });

        if (sortCol) {
            query = query.order(sortCol, { ascending: sortAsc });
        }

        // Default order by first column if none provided
        const { data, error, count } = await query.range(from, to);

        if (error) throw error;

        return NextResponse.json({
            data,
            count,
            page,
            pageSize,
            totalPages: count ? Math.ceil(count / pageSize) : 0
        });
    } catch (error: any) {
        console.error("Fetch rows error:", error);
        return NextResponse.json({ 
            error: error?.message || error?.details || "Unknown error",
            details: error?.details,
            hint: error?.hint
        }, { status: 500 });
    }
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ table: string }> }
) {
    try {
        const supabase = await getSupabaseClient(request);
        const body = await request.json();
        const paramsResolved = await params;
        const tableName = paramsResolved.table;

        const { data, error } = await supabase
            .from(tableName)
            .insert(body)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error: any) {
        console.error("Insert row error:", error);
        return NextResponse.json({ 
            error: error?.message || error?.details || "Unknown error",
            details: error?.details,
            hint: error?.hint
        }, { status: 500 });
    }
}
