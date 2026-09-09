// Shared helper: looks up the ad-click identifiers captured when the customer
// started checkout, so Purchase events land on the right campaign.
export interface Attribution {
  fbc?: string | null;
  fbp?: string | null;
  ttclid?: string | null;
  ttp?: string | null;
  user_agent?: string | null;
  client_ip?: string | null;
  email?: string | null;
}

export async function findAttribution(
  sb: any,
  opts: { sessionId?: string; planId?: string; eventTimeSec?: number },
): Promise<Attribution | null> {
  try {
    if (opts.sessionId) {
      const { data } = await sb
        .from("whop_attribution")
        .select("fbc,fbp,ttclid,ttp,user_agent,client_ip,email")
        .eq("session_id", opts.sessionId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (data) return data as Attribution;
    }

    // Fallback: most recent checkout start for the same plan within 6h before payment.
    const end = new Date(((opts.eventTimeSec ?? Math.floor(Date.now() / 1000)) + 900) * 1000).toISOString();
    const start = new Date(((opts.eventTimeSec ?? Math.floor(Date.now() / 1000)) - 6 * 3600) * 1000).toISOString();
    let q = sb
      .from("whop_attribution")
      .select("fbc,fbp,ttclid,ttp,user_agent,client_ip,email")
      .gte("created_at", start)
      .lte("created_at", end)
      .order("created_at", { ascending: false })
      .limit(1);
    if (opts.planId) q = q.eq("plan_id", opts.planId);
    const { data } = await q.maybeSingle();
    return (data as Attribution) || null;
  } catch (_e) {
    return null;
  }
}

export function fbUserData(emailHash: string | null, a: Attribution | null) {
  const ud: Record<string, unknown> = {};
  if (emailHash) ud.em = [emailHash];
  if (a?.fbc) ud.fbc = a.fbc;
  if (a?.fbp) ud.fbp = a.fbp;
  if (a?.client_ip) ud.client_ip_address = a.client_ip;
  if (a?.user_agent) ud.client_user_agent = a.user_agent;
  return ud;
}

export function ttUserData(emailHash: string | null, a: Attribution | null) {
  const u: Record<string, unknown> = {};
  if (emailHash) u.email = emailHash;
  if (a?.ttclid) u.ttclid = a.ttclid;
  if (a?.ttp) u.ttp = a.ttp;
  if (a?.client_ip) u.ip = a.client_ip;
  if (a?.user_agent) u.user_agent = a.user_agent;
  return u;
}
