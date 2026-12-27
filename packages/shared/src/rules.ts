// Regras de negócio do piloto. Fonte: docs/spec.md.

/** Região única de dados e processamento (§8 — Face Liveness não existe em sa-east-1). */
export const AWS_REGION = "us-east-1";

/** Janela de busca de um evento: índice facial e fotos não vendidas vivem esse prazo (§8). */
export const SEARCH_WINDOW_DAYS_DEFAULT = 60;
export const SEARCH_WINDOW_DAYS_MAX = 90;

/** Foto comprada fica disponível na conta do comprador (§4.3). */
export const PURCHASED_PHOTO_RETENTION_DAYS = 365;

/** Vetor do cadastro facial é apagado após esse tempo sem uso (§4.2). */
export const FACE_ENROLLMENT_INACTIVITY_DAYS = 365;

/** Limite de buscas avulsas por participante, por evento, por dia (§4.1). */
export const MAX_SEARCHES_PER_EVENT_PER_DAY = 5;

/** Alerta dispara após esse tempo sem novos envios, se o fotógrafo não concluir antes (§6). */
export const ALERT_DEBOUNCE_MINUTES = 60;

/** Idade mínima para ter conta (§8). */
export const MIN_USER_AGE = 18;

/** Lado maior da prévia com marca d'água (§9). */
export const PREVIEW_MAX_PX = 1200;

/** Comissão do eu_tivi sobre cada venda (§3). */
export const PLATFORM_COMMISSION_RATE = 0.2;

/** Pedido de remoção sem revisão do fotógrafo/admin é confirmado após esse prazo (§4.6). */
export const REMOVAL_AUTO_CONFIRM_DAYS = 7;

/** Amostras mínimas de portfólio no cadastro do fotógrafo (§4.4). */
export const MIN_PORTFOLIO_SAMPLES = 3;

const DAY_MS = 24 * 60 * 60 * 1000;

export function clampSearchWindowDays(days: number = SEARCH_WINDOW_DAYS_DEFAULT): number {
  return Math.min(Math.max(1, Math.floor(days)), SEARCH_WINDOW_DAYS_MAX);
}

/** Fim da janela de busca, contado a partir do início do evento. */
export function searchWindowEndsAt(eventStartsAt: Date, windowDays?: number): Date {
  return new Date(eventStartsAt.getTime() + clampSearchWindowDays(windowDays) * DAY_MS);
}

export type PriceRange = { minCents: number; maxCents: number };

export function isPriceInRange(priceCents: number, range: PriceRange): boolean {
  return Number.isInteger(priceCents) && priceCents >= range.minCents && priceCents <= range.maxCents;
}

/** Divide um valor entre plataforma e fotógrafo; arredondamento favorece o fotógrafo. */
export function splitSale(amountCents: number): { platformCents: number; photographerCents: number } {
  const platformCents = Math.floor(amountCents * PLATFORM_COMMISSION_RATE);
  return { platformCents, photographerCents: amountCents - platformCents };
}
