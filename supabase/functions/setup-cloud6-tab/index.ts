import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  const GS_KEY = Deno.env.get("GOOGLE_SHEETS_API_KEY");

  // Require Authorization: Bearer <LOVABLE_API_KEY> — this is an admin one-off utility.
  const authHeader = req.headers.get("Authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : "";
  if (!LOVABLE_API_KEY || !token || token !== LOVABLE_API_KEY) {
    return new Response(JSON.stringify({ error: "unauthorized" }), {
      status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const SPREADSHEET_ID = "14obDtqIzVRMebd3leIyxKZ67KR1oMpeAnbwnUVVpOsg";
  const SHEET_NAME = "Cloud6";

  // 1) add sheet
  const addRes = await fetch(`https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${SPREADSHEET_ID}:batchUpdate`, {
    method: "POST",
    headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "X-Connection-Api-Key": GS_KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ requests: [{ addSheet: { properties: { title: SHEET_NAME } } }] }),
  });
  const addText = await addRes.text();

  // 2) header row
  const headers = ["Fecha","Nombre","Teléfono","Email","Departamento","Ciudad","Dirección","Color","Talla","Variant ID","Cantidad","Total"];
  const hdrRes = await fetch(`https://connector-gateway.lovable.dev/google_sheets/v4/spreadsheets/${SPREADSHEET_ID}/values/${SHEET_NAME}!A1:L1?valueInputOption=USER_ENTERED`, {
    method: "PUT",
    headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "X-Connection-Api-Key": GS_KEY!, "Content-Type": "application/json" },
    body: JSON.stringify({ values: [headers] }),
  });
  const hdrText = await hdrRes.text();

  return new Response(JSON.stringify({ add: { status: addRes.status, body: addText }, hdr: { status: hdrRes.status, body: hdrText } }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
