import { NextResponse } from "next/server";
import { getTeamMembersWithStats } from "@/lib/queries";
import { requireApiUser } from "@/lib/rbac";

export async function GET() {
  const { error } = await requireApiUser();
  if (error) return error;

  try {
    const users = await getTeamMembersWithStats();
    return NextResponse.json({ users });
  } catch (err) {
    console.error("Users API error:", err);
    return NextResponse.json(
      { error: "Failed to load agency team" },
      { status: 500 }
    );
  }
}
