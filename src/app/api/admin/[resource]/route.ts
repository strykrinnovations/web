import { NextResponse, type NextRequest } from "next/server";
import { verifyAdminRequest } from "@/lib/admin-auth";
import {
  RESOURCE_CONFIG,
  buildResourcePayload,
  isAdminResource,
} from "@/lib/admin-crud";
import { getSupabaseAdminClient, isMissingRelationError } from "@/lib/supabase";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { resource } = await context.params;
  if (!isAdminResource(resource)) {
    return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  }

  const config = RESOURCE_CONFIG[resource];
  const supabase = getSupabaseAdminClient();
  const { data, error } = await supabase
    .from(config.table)
    .select("*")
    .order(config.orderBy, { ascending: config.ascending });

  if (error) {
    if (isMissingRelationError(error)) {
      return NextResponse.json(
        {
          items: [],
          schemaMissing: true,
          error: `Table '${config.table}' does not exist yet. Run supabase/schema.sql in Supabase SQL Editor.`,
        },
        { status: 200 }
      );
    }
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [], schemaMissing: false });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ resource: string }> }
) {
  const auth = await verifyAdminRequest(request);
  if (!auth.authorized) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const { resource } = await context.params;
  if (!isAdminResource(resource)) {
    return NextResponse.json({ error: "Unknown resource." }, { status: 404 });
  }

  const config = RESOURCE_CONFIG[resource];
  if (!config.allowCreate) {
    return NextResponse.json(
      { error: "Creation is not supported on this resource from admin." },
      { status: 405 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const built = buildResourcePayload(resource, body, true);
  if (built.error || !built.data) {
    return NextResponse.json(
      { error: built.error || "Invalid input." },
      { status: 400 }
    );
  }

  const supabase = getSupabaseAdminClient();

  // When adding an employee, optionally create or link their Supabase Auth user
  if (resource === "employees") {
    const empEmail = String(built.data.email || "").toLowerCase();
    const initialPassword =
      typeof body.password === "string" ? body.password.trim() : "";

    const { data: usersPage } = await supabase.auth.admin.listUsers({
      page: 1,
      perPage: 200,
    });
    const existingAuthUser = usersPage?.users?.find(
      (u) => u.email?.toLowerCase() === empEmail
    );

    if (existingAuthUser) {
      built.data.user_id = existingAuthUser.id;
    } else if (initialPassword) {
      if (initialPassword.length < 8) {
        return NextResponse.json(
          { error: "Initial employee password must be at least 8 characters." },
          { status: 400 }
        );
      }
      const { data: createdAuth, error: authErr } =
        await supabase.auth.admin.createUser({
          email: empEmail,
          password: initialPassword,
          email_confirm: true,
          user_metadata: {
            full_name: built.data.full_name,
            role: "employee",
          },
        });
      if (authErr || !createdAuth?.user) {
        return NextResponse.json(
          { error: authErr?.message || "Could not create employee auth account." },
          { status: 400 }
        );
      }
      built.data.user_id = createdAuth.user.id;
    }
  }

  const { data, error } = await supabase
    .from(config.table)
    .insert(built.data)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
}
