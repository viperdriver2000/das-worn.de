// Deployment-Kontext (Base-Path + Site-URL) für Worker und Node.
//
// Standard ist die Domain-Wurzel (https://das-worn.de) – dort sind BASE_PATH und
// die daraus gebauten Links leer bzw. unverändert. Für einen Betrieb unter einem
// Unterpfad (z. B. hinter einem Apache-Proxy unter https://host/das-worn) wird
// BASE_PATH=/das-worn gesetzt; alle internen Links, Asset-URLs und Sitemap-Einträge
// bekommen dann dieses Präfix. Der Proxy strippt es vor dem Weiterleiten an die App.
//
// Auf Cloudflare Workers gibt es kein `process`; dort kommen die Werte aus den
// `[vars]`-Bindings über `initBase(c.env)` in der Middleware. Node liest sie beim
// Start aus `process.env` – das Verhalten dort bleibt unverändert.
const procEnv = typeof process !== "undefined" && process.env ? process.env : {};

const read = (env) => ({
  basePath: (env.BASE_PATH || "").replace(/\/+$/, ""),
  siteUrl: (env.SITE_URL || "https://das-worn.de").replace(/\/+$/, ""),
});

export const cfg = read(procEnv);

/** Setzt Base-Path und Site-URL für den aktuellen Request (Workers: c.env). */
export function initBase(requestEnv) {
  Object.assign(cfg, read({ ...procEnv, ...(requestEnv || {}) }));
}

/** Interner Pfad -> URL inkl. Unterpfad-Präfix. */
export const u = (path) => `${cfg.basePath}${path}`;

/** Absolute URL (Canonical, og:url, Sitemap) inkl. Unterpfad. */
export const abs = (path = "/") => `${cfg.siteUrl}${cfg.basePath}${path}`;
