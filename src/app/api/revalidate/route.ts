import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";

export async function POST(request: NextRequest) {
  try {
    const { path, secret } = await request.json();

    // Verify webhook secret
    const expectedSecret = process.env.REVALIDATION_SECRET || "nashwan_cms_secret_2026";
    if (secret !== expectedSecret) {
      return NextResponse.json({ message: "Invalid revalidation secret" }, { status: 401 });
    }

    if (!path) {
      return NextResponse.json({ message: "Missing path parameter" }, { status: 400 });
    }

    revalidatePath(path);

    return NextResponse.json({
      revalidated: true,
      path,
      now: Date.now(),
    });
  } catch (error: any) {
    return NextResponse.json({ message: error.message || "Error revalidating" }, { status: 500 });
  }
}
