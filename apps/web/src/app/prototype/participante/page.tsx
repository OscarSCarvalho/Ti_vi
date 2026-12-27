// PROTÓTIPO DESCARTÁVEL — fluxo do participante com dados fictícios; 3 variantes da tela de resultados via ?variant=A|B|C.
// Não vai para produção: a rota responde 404 fora do modo de desenvolvimento.

import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ParticipantPrototype } from "./prototype";

export default function Page() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <Suspense>
      <ParticipantPrototype />
    </Suspense>
  );
}
