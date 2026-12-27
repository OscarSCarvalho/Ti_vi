"use client";

// PROTÓTIPO — fluxo do participante com estado só em memória. Sem AWS, sem banco, sem pagamento real.

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { PrototypeSwitcher } from "@/components/prototype-switcher";
import { BUNDLE_PRICE, EVENT, PHOTOS, PRICE_PER_PHOTO, brl } from "./data";
import { FakePhoto } from "./fake-photo";
import { AlertsCard, RESULT_VARIANTS, Results } from "./results";
import type { Feedback } from "./results";

const STEPS = [
  { key: "evento", name: "1 · Evento (QR)" },
  { key: "login", name: "2 · Login" },
  { key: "codigo", name: "3 · Código" },
  { key: "selfie", name: "4 · Selfie" },
  { key: "buscando", name: "5 · Buscando" },
  { key: "resultados", name: "6 · Resultados" },
  { key: "pagamento", name: "7 · Pagamento" },
  { key: "pronto", name: "8 · Pronto" },
] as const;
type Step = (typeof STEPS)[number]["key"];

export function ParticipantPrototype() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const step = (STEPS.find((s) => s.key === params.get("tela"))?.key ?? "evento") as Step;
  const variant = params.get("variant") ?? "A";

  const [contact, setContact] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bundle, setBundle] = useState(false);
  const [feedback, setFeedbackState] = useState<Record<string, Feedback>>({});
  const [removed, setRemoved] = useState<Set<string>>(new Set());
  const [alerts, setAlerts] = useState(false);
  const [toast, setToast] = useState("");

  const go = (next: Step) => {
    const p = new URLSearchParams(params);
    p.set("tela", next);
    router.push(`${pathname}?${p}`, { scroll: true });
  };

  const notMe = Object.keys(feedback).filter((id) => feedback[id] === "not_me");
  const photos = PHOTOS.filter((p) => !removed.has(p.id) && feedback[p.id] !== "not_me");
  const purchased = bundle ? photos : photos.filter((p) => selected.has(p.id));
  const amount = bundle ? BUNDLE_PRICE : purchased.length * PRICE_PER_PHOTO;

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };
  const dropFromCart = (id: string) =>
    setSelected((s) => {
      const n = new Set(s);
      n.delete(id);
      return n;
    });

  const resultsProps = {
    photos,
    notMeCount: notMe.length,
    undoNotMe: () => setFeedbackState((f) => Object.fromEntries(Object.entries(f).filter(([, v]) => v !== "not_me"))),
    selected,
    toggleSelected: (id: string) =>
      setSelected((s) => {
        const n = new Set(s);
        if (n.has(id)) n.delete(id);
        else n.add(id);
        return n;
      }),
    bundle,
    setBundle,
    feedback,
    setFeedback: (id: string, value: Feedback) => {
      setFeedbackState((f) => ({ ...f, [id]: value }));
      if (value === "not_me") dropFromCart(id);
    },
    removePhoto: (id: string) => {
      setRemoved((r) => new Set(r).add(id));
      dropFromCart(id);
      flash("Foto ocultada de todas as buscas. Vamos revisar o pedido.");
    },
    alerts,
    setAlerts,
    checkout: () => go("pagamento"),
  };

  return (
    <div className="min-h-screen bg-zinc-100 dark:bg-black">
      <div className="mx-auto min-h-screen max-w-md bg-white shadow-sm dark:bg-zinc-950">
        <TopBar step={step} />
        {step === "evento" && <EventScreen onStart={() => go("login")} />}
        {step === "login" && <LoginScreen contact={contact} setContact={setContact} onNext={() => go("codigo")} />}
        {step === "codigo" && <CodeScreen contact={contact} onNext={() => go("selfie")} />}
        {step === "selfie" && <SelfieScreen onDone={() => go("buscando")} />}
        {step === "buscando" && <SearchingScreen onDone={() => go("resultados")} />}
        {step === "resultados" && <Results variant={variant} {...resultsProps} />}
        {step === "pagamento" && (
          <PaymentScreen count={purchased.length} bundle={bundle} amount={amount} onBack={() => go("resultados")} onPaid={() => go("pronto")} />
        )}
        {step === "pronto" && <DoneScreen photos={purchased} alerts={alerts} setAlerts={setAlerts} />}
      </div>

      {toast && (
        <div className="fixed left-1/2 top-4 z-50 w-[min(calc(100%-2rem),24rem)] -translate-x-1/2 rounded-xl bg-zinc-900 px-4 py-3 text-sm text-white shadow-lg">
          {toast}
        </div>
      )}

      <PrototypeSwitcher variants={RESULT_VARIANTS}>
        <select
          value={step}
          onChange={(e) => go(e.target.value as Step)}
          className="ml-1 rounded-full bg-black/10 px-2 py-1"
          aria-label="Ir para a tela"
        >
          {STEPS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.name}
            </option>
          ))}
        </select>
      </PrototypeSwitcher>
    </div>
  );
}

// ── Telas ──────────────────────────────────────────────────────────────────

function TopBar({ step }: { step: Step }) {
  return (
    <header className="flex items-center justify-between px-4 py-3">
      <span className="text-lg font-black tracking-tight">eu_tivi</span>
      {step !== "evento" && (
        <span className="text-xs opacity-60">
          {EVENT.name} · {EVENT.date}
        </span>
      )}
    </header>
  );
}

function Primary({ children, onClick, disabled }: { children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full rounded-2xl bg-violet-600 py-4 text-base font-semibold text-white disabled:opacity-40"
    >
      {children}
    </button>
  );
}

function EventScreen({ onStart }: { onStart: () => void }) {
  return (
    <div className="pb-24">
      <FakePhoto photo={PHOTOS[2]} watermark={false} className="h-64" />
      <div className="space-y-5 px-4 pt-5">
        <div>
          <p className="text-sm uppercase tracking-wide opacity-60">{EVENT.subtitle}</p>
          <h1 className="text-3xl font-bold">{EVENT.name}</h1>
          <p className="opacity-70">
            {EVENT.venue} · {EVENT.date}
          </p>
        </div>
        <div className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
          <div className="text-2xl font-bold">{EVENT.totalPhotos.toLocaleString("pt-BR")} fotos</div>
          <div className="text-sm opacity-70">
            de {EVENT.photographers} fotógrafos do evento. Tire uma selfie e encontramos as suas.
          </div>
        </div>
        <Primary onClick={onStart}>Encontrar minhas fotos</Primary>
        <p className="text-xs leading-relaxed opacity-60">
          Usamos reconhecimento facial só para encontrar você nas fotos deste evento. As fotos ficam disponíveis por {EVENT.windowDays}{" "}
          dias. Para maiores de 18 anos.
        </p>
      </div>
    </div>
  );
}

function LoginScreen({ contact, setContact, onNext }: { contact: string; setContact: (v: string) => void; onNext: () => void }) {
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  return (
    <div className="space-y-5 px-4 pb-24 pt-6">
      <div>
        <h1 className="text-2xl font-bold">Entre para buscar</h1>
        <p className="opacity-70">Sem senha: mandamos um código.</p>
      </div>
      <input
        value={contact}
        onChange={(e) => setContact(e.target.value)}
        placeholder="E-mail ou celular"
        inputMode="email"
        className="w-full rounded-xl border border-zinc-300 bg-transparent px-4 py-3 text-base dark:border-zinc-700"
      />
      <label className="flex gap-3 text-sm">
        <input type="checkbox" checked={adult} onChange={(e) => setAdult(e.target.checked)} className="mt-0.5 h-5 w-5" />
        Tenho 18 anos ou mais
      </label>
      <label className="flex gap-3 text-sm">
        <input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} className="mt-0.5 h-5 w-5" />
        <span>
          Aceito os <u>termos</u> e o uso da minha selfie <b>só para esta busca</b> — ela é apagada logo depois.
        </span>
      </label>
      <Primary onClick={onNext} disabled={!contact.trim() || !adult || !terms}>
        Enviar código
      </Primary>
    </div>
  );
}

function CodeScreen({ contact, onNext }: { contact: string; onNext: () => void }) {
  const [code, setCode] = useState("");
  return (
    <div className="space-y-5 px-4 pb-24 pt-6">
      <div>
        <h1 className="text-2xl font-bold">Digite o código</h1>
        <p className="opacity-70">Enviamos para {contact || "você"}.</p>
      </div>
      <input
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
        inputMode="numeric"
        autoFocus
        placeholder="000000"
        className="w-full rounded-xl border border-zinc-300 bg-transparent px-4 py-3 text-center font-mono text-3xl tracking-[0.5em] dark:border-zinc-700"
      />
      <p className="text-xs opacity-50">Protótipo: qualquer código de 6 dígitos funciona.</p>
      <Primary onClick={onNext} disabled={code.length !== 6}>
        Continuar
      </Primary>
    </div>
  );
}

const LIVENESS_STEPS = ["Centralize o rosto no oval", "Aproxime um pouco o rosto", "Mantenha parado…", "Verificando que é você mesmo…"];

function SelfieScreen({ onDone }: { onDone: () => void }) {
  const [phase, setPhase] = useState(-1);
  useEffect(() => {
    if (phase < 0) return;
    if (phase >= LIVENESS_STEPS.length) {
      const t = setTimeout(onDone, 700);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setPhase(phase + 1), 1100);
    return () => clearTimeout(t);
  }, [phase, onDone]);

  const running = phase >= 0;
  const ok = phase >= LIVENESS_STEPS.length;
  return (
    <div className="space-y-5 px-4 pb-24 pt-6 text-center">
      <h1 className="text-2xl font-bold">Selfie ao vivo</h1>
      <div className="relative mx-auto h-80 w-60 overflow-hidden rounded-[50%] bg-zinc-800">
        <div className="absolute inset-0 grid place-items-center text-8xl opacity-40">🙂</div>
        <div
          className={`absolute inset-0 rounded-[50%] border-8 transition-colors duration-500 ${ok ? "border-emerald-500" : running ? "border-violet-500 animate-pulse" : "border-zinc-500"}`}
        />
      </div>
      <p className="min-h-6 font-medium">{ok ? "Tudo certo! ✓" : running ? LIVENESS_STEPS[phase] : "Vamos confirmar que é você, ao vivo."}</p>
      {!running && <Primary onClick={() => setPhase(0)}>Abrir câmera</Primary>}
      <p className="text-xs opacity-60">Por segurança, só aceitamos uma selfie tirada agora — não é possível enviar foto da galeria.</p>
    </div>
  );
}

function SearchingScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = setTimeout(onDone, 2200);
    return () => clearTimeout(t);
  }, [onDone]);
  return (
    <div className="grid place-items-center gap-4 px-4 pt-32 text-center">
      <div className="h-14 w-14 animate-spin rounded-full border-4 border-violet-500 border-t-transparent" />
      <p className="text-lg font-semibold">Procurando você em {EVENT.totalPhotos.toLocaleString("pt-BR")} fotos…</p>
      <p className="text-sm opacity-60">Sua selfie é apagada assim que a busca termina.</p>
    </div>
  );
}

function PaymentScreen({
  count,
  bundle,
  amount,
  onBack,
  onPaid,
}: {
  count: number;
  bundle: boolean;
  amount: number;
  onBack: () => void;
  onPaid: () => void;
}) {
  const [method, setMethod] = useState<"pix" | "cartao">("pix");
  if (!count) {
    return (
      <div className="space-y-4 px-4 pt-6">
        <p>Nenhuma foto escolhida.</p>
        <Primary onClick={onBack}>Voltar às fotos</Primary>
      </div>
    );
  }
  return (
    <div className="space-y-5 px-4 pb-24 pt-4">
      <button onClick={onBack} className="text-sm opacity-70">
        ← Voltar às fotos
      </button>
      <div className="rounded-2xl bg-zinc-100 p-4 dark:bg-zinc-900">
        <div className="flex justify-between font-semibold">
          <span>{bundle ? `Pacote completo · ${count} fotos` : `${count} foto${count > 1 ? "s" : ""} avulsa${count > 1 ? "s" : ""}`}</span>
          <span>{brl(amount)}</span>
        </div>
        <p className="mt-1 text-xs opacity-60">Alta resolução, sem marca d’água. A maior parte do valor vai direto para os fotógrafos.</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {(["pix", "cartao"] as const).map((m) => (
          <button
            key={m}
            onClick={() => setMethod(m)}
            className={`rounded-xl border-2 py-3 font-semibold ${method === m ? "border-violet-500" : "border-zinc-200 dark:border-zinc-800"}`}
          >
            {m === "pix" ? "Pix" : "Cartão"}
          </button>
        ))}
      </div>
      {method === "pix" ? (
        <div className="space-y-3 text-center">
          <FakeQr />
          <button className="w-full rounded-xl border border-zinc-300 py-3 text-sm font-medium dark:border-zinc-700">Copiar código Pix</button>
        </div>
      ) : (
        <div className="space-y-2">
          {["Número do cartão", "Nome impresso", "Validade        CVV"].map((p) => (
            <input key={p} placeholder={p} className="w-full rounded-xl border border-zinc-300 bg-transparent px-4 py-3 dark:border-zinc-700" />
          ))}
        </div>
      )}
      <Primary onClick={onPaid}>{method === "pix" ? "Simular Pix recebido" : `Pagar ${brl(amount)}`}</Primary>
    </div>
  );
}

function FakeQr() {
  const cells = Array.from({ length: 21 * 21 }, (_, i) => (i * 7919 + (i % 13) * 31) % 5 < 2);
  return (
    <div className="mx-auto grid w-48 grid-cols-[repeat(21,1fr)] bg-white p-2">
      {cells.map((on, i) => (
        <div key={i} className={`aspect-square ${on ? "bg-black" : ""}`} />
      ))}
    </div>
  );
}

function DoneScreen({ photos, alerts, setAlerts }: { photos: typeof PHOTOS; alerts: boolean; setAlerts: (on: boolean) => void }) {
  return (
    <div className="space-y-5 px-4 pb-24 pt-6">
      <div className="text-center">
        <div className="text-5xl">🎉</div>
        <h1 className="mt-2 text-2xl font-bold">Pagamento aprovado</h1>
        <p className="opacity-70">Suas fotos ficam na sua conta por 1 ano.</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {photos.map((p) => (
          <div key={p.id}>
            <FakePhoto photo={p} watermark={false} className="aspect-[3/4] rounded-xl" />
            <button onClick={() => alert("Protótipo: aqui baixaria o original.")} className="mt-1 w-full rounded-lg bg-zinc-100 py-2 text-sm font-medium dark:bg-zinc-900">
              Baixar original
            </button>
          </div>
        ))}
      </div>
      <AlertsCard alerts={alerts} setAlerts={setAlerts} />
    </div>
  );
}
