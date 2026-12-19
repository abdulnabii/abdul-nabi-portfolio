import crypto from "crypto";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";

const SLUG_PATTERN = /^[a-zA-Z0-9_-]{1,120}$/;

function safeSecretEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const secret = searchParams.get("secret");
  const type = searchParams.get("type");
  const slug = searchParams.get("slug");

  const session = await getAdminSession();
  const configuredToken = process.env.PREVIEW_SECRET_TOKEN;
  const hasValidToken =
    Boolean(configuredToken && configuredToken.length >= 16 && secret) &&
    safeSecretEqual(secret as string, configuredToken as string);

  if (!session && !hasValidToken) {
    return new Response("Unauthorized preview access", { status: 401 });
  }

  if (!slug || !SLUG_PATTERN.test(slug)) {
    return new Response("Invalid or missing slug parameter", { status: 400 });
  }

  draftMode().enable();

  if (type === "project") {
    redirect(`/projects/${slug}`);
  } else {
    redirect(`/blog/${slug}`);
  }
}
