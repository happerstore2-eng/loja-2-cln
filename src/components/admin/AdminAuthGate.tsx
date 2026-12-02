import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { getAdminPwd, setAdminPwd, clearAdminPwd } from "@/lib/adminAuth";

async function verify(pwd: string) {
  const res = await fetch("/api/admin-auth", {
    method: "POST",
    headers: { "x-admin-password": pwd, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "verify" }),
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as any)?.error || "Senha incorreta");
  }
}

export function AdminAuthGate({ children }: { children: React.ReactNode }) {
  const [authed, setAuthed] = useState(false);
  const [checking, setChecking] = useState(true);
  const [pwdInput, setPwdInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // On mount, if we already have a stored pwd, verify it silently.
  useEffect(() => {
    const stored = getAdminPwd();
    if (!stored) {
      setChecking(false);
      return;
    }
    (async () => {
      try {
        await verify(stored);
        setAdminPwd(stored); // ensure legacy keys are seeded
        setAuthed(true);
      } catch {
        clearAdminPwd();
      } finally {
        setChecking(false);
      }
    })();
  }, []);

  async function handleLogin(e?: React.FormEvent) {
    e?.preventDefault();
    if (!pwdInput) return;
    setSubmitting(true);
    try {
      await verify(pwdInput);
      setAdminPwd(pwdInput);
      setAuthed(true);
    } catch {
      toast.error("Senha incorreta");
    } finally {
      setSubmitting(false);
    }
  }

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-6">
        <Card className="w-full max-w-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" /> Admin
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <Label>Senha</Label>
                <Input
                  type="password"
                  value={pwdInput}
                  onChange={(e) => setPwdInput(e.target.value)}
                  autoFocus
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={submitting || !pwdInput}
              >
                {submitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  "Entrar"
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <>{children}</>;
}
