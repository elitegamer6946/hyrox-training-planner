import { getSession } from "@/lib/auth";
import { verifyToken } from "@/lib/jwt";

export async function getUserId(request: Request): Promise<string | null> {
  const auth = request.headers.get("authorization");
  if (auth?.startsWith("Bearer ")) {
    const payload = await verifyToken(auth.slice(7));
    return payload?.sub ?? null;
  }

  const session = await getSession();
  return session?.user?.id ?? null;
}
