// PROTÓTIPO — dados fictícios. Nada aqui vem da AWS nem de um banco.

export const EVENT = {
  name: "Noite Acústica",
  subtitle: "Festival Fictício 2026",
  venue: "Arena Exemplo, São Paulo",
  date: "13 dez 2026",
  totalPhotos: 1284,
  photographers: 3,
  windowDays: 60,
};

export const PRICE_PER_PHOTO = 15;
export const BUNDLE_PRICE = 59;

export type Photo = {
  id: string;
  moment: string;
  time: string;
  photographer: string;
  similarity: number;
  /** Matiz da ilustração; só para as fotos falsas não ficarem iguais. */
  hue: number;
  /** Posição horizontal (0–1) da pessoa encontrada na ilustração. */
  youAt: number;
};

export const PHOTOS: Photo[] = [
  { id: "f1", moment: "Chegada", time: "19:42", photographer: "Lu Andrade", similarity: 99.6, hue: 28, youAt: 0.35 },
  { id: "f2", moment: "Abertura", time: "20:15", photographer: "Caio Menezes", similarity: 99.1, hue: 265, youAt: 0.6 },
  { id: "f3", moment: "Show principal", time: "21:03", photographer: "Lu Andrade", similarity: 98.8, hue: 320, youAt: 0.5 },
  { id: "f4", moment: "Show principal", time: "21:27", photographer: "Rafa Tavares", similarity: 98.2, hue: 200, youAt: 0.25 },
  { id: "f5", moment: "Bis", time: "22:48", photographer: "Caio Menezes", similarity: 97.5, hue: 345, youAt: 0.7 },
  { id: "f6", moment: "Pós-show", time: "23:10", photographer: "Rafa Tavares", similarity: 96.9, hue: 45, youAt: 0.45 },
  { id: "f7", moment: "Pós-show", time: "23:22", photographer: "Lu Andrade", similarity: 96.1, hue: 160, youAt: 0.55 },
];

export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
