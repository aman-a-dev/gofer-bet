"use client";

import { useRouter } from "next/navigation";
import { IconLogout } from "@tabler/icons-react";
import { Button } from "@/components/ui/button";
import { authClient } from "@/lib/auth-client";
import { toast } from "@/components/ui/toast";

export function SignOutButton() {
  const router = useRouter();
  async function signOut() {
    await authClient.signOut();
    toast.add({ title: "Signed out", type: "success" });
    router.push("/");
    router.refresh();
  }
  return (
    <Button variant="outline" className="w-full" onClick={signOut}>
      <IconLogout className="mr-2 size-4" /> Sign out
    </Button>
  );
}
