import { useState, useEffect } from "react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnnouncementBar } from "@/components/AnnouncementBar";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, CheckCircle2, XCircle, MailX } from "lucide-react";

const UnsubscribePage = () => {
  const [status, setStatus] = useState<"loading" | "valid" | "already" | "invalid" | "success" | "error">("loading");
  const [token, setToken] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("token");
    if (!t) {
      setStatus("invalid");
      return;
    }
    setToken(t);

    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
    const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

    fetch(`${supabaseUrl}/functions/v1/handle-email-unsubscribe?token=${t}`, {
      headers: { apikey: supabaseKey },
    })
      .then((r) => r.json())
      .then((data) => {
        if (data.valid === false && data.reason === "already_unsubscribed") {
          setStatus("already");
        } else if (data.valid) {
          setStatus("valid");
        } else {
          setStatus("invalid");
        }
      })
      .catch(() => setStatus("invalid"));
  }, []);

  const handleUnsubscribe = async () => {
    setStatus("loading");
    try {
      const { data, error } = await supabase.functions.invoke("handle-email-unsubscribe", {
        body: { token },
      });
      if (error) throw error;
      if (data?.success) {
        setStatus("success");
      } else if (data?.reason === "already_unsubscribed") {
        setStatus("already");
      } else {
        setStatus("error");
      }
    } catch {
      setStatus("error");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <AnnouncementBar />
      <Header />
      <main className="container mx-auto px-4 py-16 lg:py-24 max-w-md text-center">
        {status === "loading" && (
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground mx-auto" />
        )}

        {status === "valid" && (
          <>
            <MailX className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h1 className="font-display text-2xl tracking-tight mb-3">Cancelar Inscrição</h1>
            <p className="text-muted-foreground text-sm mb-6">
              Tem certeza que deseja cancelar o recebimento de e-mails da Panthari?
            </p>
            <button
              onClick={handleUnsubscribe}
              className="bg-primary text-primary-foreground px-6 py-3 rounded-xl text-sm font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              Confirmar Cancelamento
            </button>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
            <h1 className="font-display text-2xl tracking-tight mb-3">Inscrição Cancelada</h1>
            <p className="text-muted-foreground text-sm">
              Você não receberá mais e-mails da Panthari.
            </p>
          </>
        )}

        {status === "already" && (
          <>
            <CheckCircle2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h1 className="font-display text-2xl tracking-tight mb-3">Já Cancelado</h1>
            <p className="text-muted-foreground text-sm">
              Sua inscrição já foi cancelada anteriormente.
            </p>
          </>
        )}

        {status === "invalid" && (
          <>
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h1 className="font-display text-2xl tracking-tight mb-3">Link Inválido</h1>
            <p className="text-muted-foreground text-sm">
              Este link de cancelamento é inválido ou expirou.
            </p>
          </>
        )}

        {status === "error" && (
          <>
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h1 className="font-display text-2xl tracking-tight mb-3">Erro</h1>
            <p className="text-muted-foreground text-sm">
              Ocorreu um erro ao processar seu pedido. Tente novamente mais tarde.
            </p>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default UnsubscribePage;
