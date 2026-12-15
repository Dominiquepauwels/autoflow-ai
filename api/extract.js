// Vercel serverfunctie: POST /api/extract
// Leest een koopcontract (PDF) en een rijbewijs/ID/KvK-uittreksel (afbeelding of PDF) met Claude
// en geeft de dossiervelden terug als JSON. De API-sleutel staat alleen hier (env ANTHROPIC_API_KEY).
import Anthropic from "@anthropic-ai/sdk";

let client = null; // lui aangemaakt, zodat een ontbrekende sleutel een nette foutmelding geeft

const VELDEN = ["kenteken", "meldcode", "km", "regeling", "prijs", "naam", "adres", "postcode", "plaats", "rijbewijs", "iban", "email"];
const TYPES = ["application/pdf", "image/png", "image/jpeg", "image/webp", "image/gif"];
const MAX_BESTANDEN = 4;
const MAX_BYTES = 4 * 1024 * 1024; // Vercel staat ~4,5 MB per verzoek toe

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["dossier", "twijfel", "documenten", "opmerkingen"],
  properties: {
    dossier: {
      type: "object",
      additionalProperties: false,
      required: VELDEN,
      properties: {
        kenteken: { type: "string", description: "Nederlands kenteken met streepjes, bv. K-705-SX" },
        meldcode: { type: "string", description: "Meldcode: laatste 4 cijfers van het VIN" },
        km: { type: "string", description: "Kilometerstand, cijfers met punt als duizendtal, bv. 48.210" },
        regeling: { type: "string", enum: ["marge", "btw", ""] },
        prijs: { type: "string", description: "Totaal te betalen bedrag in euro, Nederlandse notatie zonder valutateken, bv. 24.950" },
        naam: { type: "string", description: "Voor- en achternaam in normale hoofdletters, bv. Sanne Kortenhoeven" },
        adres: { type: "string", description: "Straat en huisnummer" },
        postcode: { type: "string", description: "Postcode als 1234 AB" },
        plaats: { type: "string" },
        rijbewijs: { type: "string", description: "Rijbewijsnummer (veld 5), 10 cijfers" },
        iban: { type: "string", description: "IBAN voor uitbetaling, in groepen van 4" },
        email: { type: "string" },
      },
    },
    twijfel: { type: "array", items: { type: "string", enum: VELDEN }, description: "Velden die onzeker, slecht leesbaar of tegenstrijdig zijn" },
    documenten: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["bestand", "soort"],
        properties: { bestand: { type: "string" }, soort: { type: "string", enum: ["contract", "id", "kvk", "anders"] } },
      },
    },
    opmerkingen: { type: "array", items: { type: "string" }, description: "Hooguit 3 korte controle-opmerkingen in het Nederlands" },
  },
};

const SYSTEM = `Je bent de documentlezer van een Nederlands autobedrijf. Je haalt gegevens uit koopcontracten, inruilcontracten, rijbewijzen, ID-bewijzen en KvK-uittreksels, zodat een medewerker ze alleen nog hoeft te controleren.

Regels:
- Neem alleen over wat echt in de documenten staat. Staat iets er niet in, geef dan een lege string; gok nooit.
- prijs is het totaal dat de koper betaalt (bij verkoop) of dat het bedrijf betaalt (bij inkoop).
- regeling is "marge" als de margeregeling genoemd wordt of geen BTW apart staat vermeld, "btw" als er BTW apart op staat, anders "".
- Bij verkoop is de klant de koper; bij inkoop is de klant de verkoper/vorige eigenaar.
- Zet een veld in twijfel als het slecht leesbaar is, als documenten elkaar tegenspreken, of als je het moest afleiden.
- In opmerkingen: kort wat de medewerker moet weten, bijvoorbeeld of de naam op het rijbewijs overeenkomt met het contract, of dat het rijbewijs verlopen is. Noem een document dat als specimen of voorbeeld is gemarkeerd ook zo.`;

function kies(body) {
  const fout = (m) => ({ fout: m });
  if (!body || typeof body !== "object") return fout("Geen gegevens ontvangen.");
  const modus = body.modus === "inkoop" ? "inkoop" : "verkoop";
  const lijst = Array.isArray(body.bestanden) ? body.bestanden : [];
  if (!lijst.length) return fout("Geen bestanden ontvangen.");
  if (lijst.length > MAX_BESTANDEN) return fout(`Maximaal ${MAX_BESTANDEN} bestanden tegelijk.`);
  let totaal = 0;
  for (const f of lijst) {
    if (!f || typeof f.data !== "string" || !TYPES.includes(f.type)) return fout("Alleen PDF, PNG, JPG, WEBP of GIF.");
    totaal += Math.floor((f.data.length * 3) / 4);
  }
  if (totaal > MAX_BYTES) return fout("Bestanden samen groter dan 4 MB.");
  return { modus, lijst };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ ok: false, fout: "Alleen POST." });
  const k = kies(req.body);
  if (k.fout) return res.status(400).json({ ok: false, fout: k.fout });

  const content = [];
  k.lijst.forEach((f, i) => {
    const naam = String(f.naam || `bestand-${i + 1}`).slice(0, 120);
    content.push({ type: "text", text: `Bestand ${i + 1}: ${naam}` });
    content.push(
      f.type === "application/pdf"
        ? { type: "document", title: naam, source: { type: "base64", media_type: "application/pdf", data: f.data } }
        : { type: "image", source: { type: "base64", media_type: f.type, data: f.data } }
    );
  });
  content.push({ type: "text", text: `Dit is een ${k.modus === "verkoop" ? "VERKOOP (aflevering aan een koper)" : "INKOOP/INRUIL (auto komt binnen van een verkoper)"}. Vul het dossier.` });

  if (!client) {
    try {
      client = new Anthropic();
    } catch (e) {
      return res.status(500).json({ ok: false, fout: "ANTHROPIC_API_KEY ontbreekt op de server." });
    }
  }
  try {
    const r = await client.beta.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 8000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: SCHEMA } },
      system: SYSTEM,
      messages: [{ role: "user", content }],
    });
    if (r.stop_reason === "refusal") return res.status(422).json({ ok: false, fout: "Claude kon deze documenten niet verwerken." });
    if (r.stop_reason === "max_tokens") return res.status(502).json({ ok: false, fout: "Antwoord afgebroken; probeer opnieuw." });
    const tekst = r.content.filter((b) => b.type === "text").map((b) => b.text).join("");
    const data = JSON.parse(tekst);
    return res.status(200).json({ ok: true, model: r.model, ...data });
  } catch (e) {
    if (e instanceof Anthropic.CredentialsError) return res.status(500).json({ ok: false, fout: "ANTHROPIC_API_KEY ontbreekt op de server." });
    if (e instanceof Anthropic.AuthenticationError) return res.status(500).json({ ok: false, fout: "ANTHROPIC_API_KEY ontbreekt of is ongeldig op de server." });
    if (e instanceof Anthropic.RateLimitError) return res.status(429).json({ ok: false, fout: "Even te druk bij Claude; probeer het zo opnieuw." });
    if (e instanceof Anthropic.APIError) return res.status(502).json({ ok: false, fout: `Claude-fout ${e.status ?? ""}`.trim() });
    if (e instanceof SyntaxError) return res.status(502).json({ ok: false, fout: "Onleesbaar antwoord van Claude." });
    console.error("extract:", e);
    return res.status(500).json({ ok: false, fout: "Onbekende fout bij uitlezen." });
  }
}
