import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { requireApiPermission } from "@/modules/auth/guards";
import { assertSameOrigin } from "@/lib/csrf";
import { getRequestIp } from "@/lib/request-ip";
import { replaceZabbixPassword, zabbixPasswordReplaceSchema } from "@/modules/settings";
import { requireSessionUserId } from "@/modules/auth/session";

/**
 * PUT /api/settings/zabbix/key — replace the Zabbix password.
 * The response includes the saved password. Ciphertext is not returned.
 */
export async function PUT(request: Request) {
  const origin = assertSameOrigin(request);
  if (!origin.ok) return origin.response;

  const gate = await requireApiPermission("settings:write");
  if (!gate.ok) return gate.response;

  let userId: string;
  try {
    userId = requireSessionUserId(gate.ctx);
  } catch {
    return NextResponse.json(
      { error: "Forbidden", code: "FORBIDDEN" },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body", code: "BAD_REQUEST" },
      { status: 400 },
    );
  }

  try {
    const parsed = zabbixPasswordReplaceSchema.parse(body);
    const ip = await getRequestIp();
    const settings = await replaceZabbixPassword(parsed, { userId, ip });
    return NextResponse.json(
      { settings },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Validation failed", code: "VALIDATION_ERROR" },
        { status: 400 },
      );
    }
    throw error;
  }
}
