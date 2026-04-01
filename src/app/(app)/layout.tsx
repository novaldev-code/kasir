import { AppShell } from "@/components/shared/app-shell";
import { requireUser } from "@/server/services/auth-service";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();

  return <AppShell user={user}>{children}</AppShell>;
}
