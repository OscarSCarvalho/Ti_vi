// Tipos do domínio. Ver glossário e entidades em docs/spec.md (§2, §9).

export type EventStatus = "draft" | "open" | "closed" | "expired";

/** `hidden`: alguém pediu remoção e a foto aguarda revisão (§4.6). */
export type PhotoStatus = "processing" | "visible" | "hidden" | "removed";

export type MatchFeedback = "me" | "not_me";

export type RemovalRequestStatus = "pending" | "confirmed" | "restored";

export type OrderStatus = "pending" | "paid" | "failed" | "refunded";

/** Compra de fotos avulsas ou do pacote "todas as minhas fotos do evento" (§3). */
export type OrderKind = "photos" | "event_bundle";

export type AlertChannel = "email" | "web_push";
