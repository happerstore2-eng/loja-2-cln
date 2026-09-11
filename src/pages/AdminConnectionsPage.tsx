import AdAccountsPanel from "@/components/admin/AdAccountsPanel";

const PWD_KEY = "orders-admin-pwd";

export default function AdminConnectionsPage() {
  const pwd = typeof window !== "undefined" ? sessionStorage.getItem(PWD_KEY) || "" : "";
  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-lg font-semibold">Conexões</h1>
        <p className="text-xs text-muted-foreground">
          Conecte contas de anúncios (Meta / TikTok) para puxar o gasto automaticamente.
        </p>
      </div>
      <AdAccountsPanel pwd={pwd} />
    </div>
  );
}
