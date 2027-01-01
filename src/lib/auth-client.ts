import { createAuthClient } from "better-auth/react";
import { telegramClient } from "better-auth-telegram/client";
import { inferAdditionalFields } from "better-auth/client/plugins";
import { multiSessionClient } from "better-auth/client/plugins";
import type { auth } from "./auth";
import { adminClient } from "better-auth/client/plugins"

export const authClient = createAuthClient({
  plugins: [adminClient(), inferAdditionalFields<typeof auth>(), multiSessionClient(), telegramClient()],
});

export const { useSession } = authClient;
