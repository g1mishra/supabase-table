import { NextResponse } from "next/server";
import { getSupabaseClient } from "../../../../utils/supabase";

// Since Supabase tables might have arbitrary primary keys (id, uuid, etc.)
// We use a query parameter to specify the primary key column down to the row.
// Usage: DELETE /api/tables/[table]/[id]?pk=id
export async function PUT(
    request: Request,
    { params }: { params: Promise<{ table: string, id: string }> }
) {
    try {
        const supabase = await getSupabaseClient(request);
        const body = await request.json();
        const paramsResolved = await params;
        const tableName = paramsResolved.table;
        const id = paramsResolved.id;

        const { searchParams } = new URL(request.url);
        const pkColumn = searchParams.get("pk") || "id";

        const { data, error } = await supabase
            .from(tableName)
            .update(body)
            .eq(pkColumn, id)
            .select()
            .single();

        if (error) throw error;

        return NextResponse.json({ data });
    } catch (error: any) {
        console.error("Update row error:", error);
        return NextResponse.json({ 
            error: error?.message || error?.details || "Unknown error",
            details: error?.details,
            hint: error?.hint
        }, { status: 500 });
    }
}

export async function DELETE(
    request: Request,
    { params }: { params: Promise<{ table: string, id: string }> }
) {
    try {
        const supabase = await getSupabaseClient(request);
        const paramsResolved = await params;
        const tableName = paramsResolved.table;
        const id = paramsResolved.id;

        const { searchParams } = new URL(request.url);
        const pkColumn = searchParams.get("pk") || "id";

        const { error } = await supabase
            .from(tableName)
            .delete()
            .eq(pkColumn, id);

        if (error) throw error;

        return NextResponse.json({ success: true });
    } catch (error: any) {
        console.error("Delete row error:", error);
        return NextResponse.json({ 
            error: error?.message || error?.details || "Unknown error",
            details: error?.details,
            hint: error?.hint
        }, { status: 500 });
    }
}
