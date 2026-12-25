
import { db } from "./index";
import { users } from "./schema";
import { eq } from "drizzle-orm";

const DEV_EMAIL = "dev-host@coroute.local";

export async function getDevHostId() {
  const existingUsers = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, DEV_EMAIL))
    .limit(1);

  if (existingUsers.length > 0) {
    return existingUsers[0].id;
  }

  const [newUser] = await db
    .insert(users)
    .values({
      name: "Development Host",
      email: DEV_EMAIL,
    })
    .returning({ id: users.id });

  return newUser.id;
}
