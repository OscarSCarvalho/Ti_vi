"use client";

// PROTÓTIPO — três variantes estruturalmente diferentes da tela de resultados.
//   A (Galeria):       grade de miniaturas, seleção por toque, barra de compra fixa.
//   B (Uma por vez):   uma foto em tela cheia, confirma "sou eu" e decide foto a foto.
//   C (Pacote primeiro): oferta do pacote no topo; avulsas numa linha do tempo do evento.

import { useState } from "react";
import { BUNDLE_PRICE, EVENT, PRICE_PER_PHOTO, brl } from "./data";
import type { Photo } from "./data";
import { FakePhoto } from "./fake-photo";

export type Feedback = "me" | "not_me";

export type ResultsProps = {
  photos: Photo[];
  notMeCount: number;
  undoNotMe: () => void;
  selected: Set<string>;
  toggleSelected: (id: string) => void;
  bundle: boolean;
  setBundle: (on: boolean) => void;
  feedback: Record<string, Feedback>;
  setFeedback: (id: string, value: Feedback) => void;
  removePhoto: (id: string) => void;
  alerts: boolean;
  setAlerts: (on: boolean) => void;
  checkout: () => void;
};

export const RESULT_VARIANTS = [
  { key: "A", name: "Galeria" },
  { key: "B", name: "Uma por vez" },
  { key: "C", name: "Pacote primeiro" },
];

export function Results(props: ResultsProps & { variant: string }) {
  if (props.variant === "B") return <VariantB {...props} />;
  if (props.variant === "C") return <VariantC {...props} />;
  return <VariantA {...props} />;
}

// ── Peças compartilhadas ───────────────────────────────────────────────────

function total({ bundle, selected }: Pick<ResultsProps, "bundle" | "selected">) {
  return bundle ? BUNDLE_PRICE : selected.size * PRICE_PER_PHOTO;
}

function CheckoutBar(props: ResultsProps) {
  const { bundle, selected, setBundle, checkout, photos } = props;
  const count = bundle ? photos.length : selected.size;
  const bundleIsCheaper = !bundle && selected.size * PRICE_PER_PHOTO > BUNDLE_PRICE;
  if (!count) return null;
  return (
    <div className="fixed bottom-16 left-1/2 z-40 w-[min(calc(100%-2rem),26rem)] -translate-x-1/2 rounded-2xl bg-zinc-900 p-3 text-white shadow-xl dark:bg-zinc-100 dark:text-zinc-900">
      {bundleIsCheaper && (
        <button onClick={() => setBundle(true)} className="mb-2 w-full rounded-lg bg-amber-400 px-3 py-1.5 text-left text-sm font-medium text-black">
          O pacote com todas as {photos.length} sai por {brl(BUNDLE_PRICE)} — trocar para o pacote
        </button>
      )}
      <div className="flex items-center gap-3">
        <div className="flex-1 text-sm">
          <div className="font-semibold">{bundle ? `Pacote · ${count} fotos` : `${count} foto${count > 1 ? "s" : ""}`}</div>
          <div className="opacity-70">{brl(total(props))}</div>
        </div>
        {bundle && (
          <button onClick={() => setBundle(false)} className="text-xs underline opacity-70">
            escolher avulsas
          </button>
        )}
        <button onClick={checkout} className="rounded-xl bg-violet-500 px-4 py-2.5 text-sm font-semibold text-white">
          Comprar
        </button>
      </div>
    </div>
  );
}

export function AlertsCard({ alerts, setAlerts }: Pick<ResultsProps, "alerts" | "setAlerts">) {
  const [asking, setAsking] = useState(false);
  if (alerts) {
    return (
      <div className="rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm">
        <div className="font-semibold">🔔 Alertas ativados</div>
        <p className="mt-1 opacity-80">Vamos te avisar quando você aparecer em fotos de outros eventos.</p>
        <button onClick={() => setAlerts(false)} className="mt-2 text-xs underline opacity-70">
          Desativar e apagar meu cadastro facial
        </button>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-zinc-300 p-4 text-sm dark:border-zinc-700">
      <div className="font-semibold">🔔 Quer ser avisado quando aparecer em outros eventos?</div>
      {asking ? (
        <>
          <p className="mt-2 opacity-80">
            Para isso guardamos um código numérico do seu rosto — nunca a foto. Ele só serve para te avisar, e é apagado quando você
            desativar ou após 12 meses sem uso.
          </p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => setAlerts(true)} className="rounded-lg bg-violet-600 px-3 py-2 font-semibold text-white">
              Concordo, ativar
            </button>
            <button onClick={() => setAsking(false)} className="rounded-lg px-3 py-2 opacity-70">
              Agora não
            </button>
          </div>
        </>
      ) : (
        <button onClick={() => setAsking(true)} className="mt-2 rounded-lg bg-zinc-900 px-3 py-2 font-semibold text-white dark:bg-zinc-100 dark:text-zinc-900">
          Ativar alertas
        </button>
      )}
    </div>
  );
}

function PhotoMenu({ photo, setFeedback, removePhoto }: { photo: Photo } & Pick<ResultsProps, "setFeedback" | "removePhoto">) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          setOpen(!open);
        }}
        className="rounded-full bg-black/60 px-2 py-0.5 text-sm text-white"
        aria-label="Mais opções"
      >
        ⋯
      </button>
      {open && (
        <div className="absolute right-0 z-10 mt-1 w-48 overflow-hidden rounded-xl bg-white text-sm text-zinc-900 shadow-xl" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => setFeedback(photo.id, "not_me")} className="block w-full px-3 py-2 text-left hover:bg-zinc-100">
            Não sou eu
          </button>
          <button onClick={() => removePhoto(photo.id)} className="block w-full px-3 py-2 text-left text-red-600 hover:bg-zinc-100">
            Remover esta foto minha
          </button>
        </div>
      )}
    </div>
  );
}

function NotMeNotice({ notMeCount, undoNotMe }: Pick<ResultsProps, "notMeCount" | "undoNotMe">) {
  if (!notMeCount) return null;
  return (
    <p className="text-xs opacity-70">
      {notMeCount} foto{notMeCount > 1 ? "s" : ""} marcada{notMeCount > 1 ? "s" : ""} como “não sou eu”.{" "}
      <button onClick={undoNotMe} className="underline">
        Desfazer
      </button>
    </p>
  );
}

// ── A: Galeria ─────────────────────────────────────────────────────────────

function VariantA(props: ResultsProps) {
  const { photos, selected, toggleSelected, bundle } = props;
  return (
    <div className="space-y-4 px-4 pb-44 pt-2">
      <div>
        <h1 className="text-2xl font-bold">Encontramos {photos.length} fotos suas</h1>
        <p className="text-sm opacity-70">
          {EVENT.name} · toque para escolher · {brl(PRICE_PER_PHOTO)} cada
        </p>
        <NotMeNotice {...props} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {photos.map((p) => {
          const on = bundle || selected.has(p.id);
          return (
            <div
              key={p.id}
              onClick={() => toggleSelected(p.id)}
              className={`relative cursor-pointer overflow-hidden rounded-xl ring-violet-500 ${on ? "ring-4" : ""}`}
            >
              <FakePhoto photo={p} className="aspect-[3/4]" />
              <span
                className={`absolute left-2 top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-white text-xs font-bold text-white ${on ? "bg-violet-500" : "bg-black/30"}`}
              >
                {on ? "✓" : ""}
              </span>
              <div className="absolute right-2 top-2">
                <PhotoMenu photo={p} {...props} />
              </div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 p-2 text-xs text-white">
                {p.moment} · {p.time}
              </div>
            </div>
          );
        })}
      </div>
      <AlertsCard {...props} />
      <CheckoutBar {...props} />
    </div>
  );
}

// ── B: Uma por vez ─────────────────────────────────────────────────────────

function VariantB(props: ResultsProps) {
  const { photos, selected, toggleSelected, feedback, setFeedback, bundle, setBundle } = props;
  const [i, setI] = useState(0);
  const done = i >= photos.length;
  const p = photos[Math.min(i, photos.length - 1)];

  if (!photos.length) return <p className="p-6">Nenhuma foto para mostrar.</p>;

  return (
    <div className="flex flex-col pb-44">
      <div className="flex gap-1 px-4 pt-2">
        {photos.map((ph, n) => (
          <div key={ph.id} className={`h-1 flex-1 rounded-full ${n <= i ? "bg-violet-500" : "bg-zinc-300 dark:bg-zinc-700"}`} />
        ))}
      </div>

      {done ? (
        <div className="space-y-4 px-4 pt-6">
          <h1 className="text-2xl font-bold">Pronto! Você viu as {photos.length} fotos.</h1>
          <p className="opacity-70">
            Escolheu {selected.size}. {selected.size * PRICE_PER_PHOTO > BUNDLE_PRICE ? "O pacote completo sai mais barato:" : "Ou leve todas:"}
          </p>
          <button
            onClick={() => setBundle(!bundle)}
            className={`w-full rounded-2xl border-2 p-4 text-left ${bundle ? "border-violet-500 bg-violet-500/10" : "border-zinc-300 dark:border-zinc-700"}`}
          >
            <div className="font-semibold">Pacote com todas as {photos.length} fotos</div>
            <div className="text-sm opacity-70">
              {brl(BUNDLE_PRICE)} em vez de {brl(photos.length * PRICE_PER_PHOTO)}
            </div>
          </button>
          <button onClick={() => setI(0)} className="text-sm underline opacity-70">
            Rever as fotos
          </button>
          <AlertsCard {...props} />
        </div>
      ) : (
        <>
          <div className="px-4 pt-3 text-sm opacity-70">
            Foto {i + 1} de {photos.length} · {p.moment} · {p.time}
          </div>
          <div className="relative mx-4 mt-2 overflow-hidden rounded-2xl">
            <FakePhoto photo={p} className="aspect-[3/4]" />
            <div className="absolute right-2 top-2">
              <PhotoMenu photo={p} {...props} />
            </div>
            {i > 0 && (
              <button onClick={() => setI(i - 1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/50 px-3 py-2 text-white" aria-label="Foto anterior">
                ‹
              </button>
            )}
          </div>
          <div className="grid grid-cols-2 gap-2 px-4 pt-3">
            <button
              onClick={() => {
                setFeedback(p.id, "not_me");
              }}
              className="rounded-xl border border-zinc-300 py-3 font-semibold dark:border-zinc-700"
            >
              Não sou eu
            </button>
            <button
              onClick={() => {
                setFeedback(p.id, "me");
                if (!selected.has(p.id)) toggleSelected(p.id);
                setI(i + 1);
              }}
              className="rounded-xl bg-violet-600 py-3 font-semibold text-white"
            >
              Sou eu · quero ({brl(PRICE_PER_PHOTO)})
            </button>
          </div>
          <button
            onClick={() => {
              setFeedback(p.id, "me");
              if (selected.has(p.id)) toggleSelected(p.id);
              setI(i + 1);
            }}
            className="mx-4 mt-2 py-2 text-sm underline opacity-70"
          >
            Sou eu, mas não quero esta
          </button>
          {feedback[p.id] === "me" && <p className="px-4 text-center text-xs opacity-60">Você já confirmou esta foto.</p>}
          <div className="px-4">
            <NotMeNotice {...props} />
          </div>
        </>
      )}
      <CheckoutBar {...props} />
    </div>
  );
}

// ── C: Pacote primeiro ─────────────────────────────────────────────────────

function VariantC(props: ResultsProps) {
  const { photos, selected, toggleSelected, bundle, setBundle, checkout } = props;
  const moments = [...new Set(photos.map((p) => p.moment))];
  const full = photos.length * PRICE_PER_PHOTO;

  return (
    <div className="pb-44">
      <div className="relative">
        <div className="grid h-72 grid-cols-3 grid-rows-2 gap-0.5">
          {photos.slice(0, 4).map((p, n) => (
            <FakePhoto key={p.id} photo={p} className={n === 0 ? "col-span-2 row-span-2" : ""} />
          ))}
        </div>
        {photos.length > 4 && (
          <span className="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-xs text-white">+{photos.length - 4}</span>
        )}
      </div>

      <div className="space-y-3 px-4 pt-4">
        <p className="text-sm uppercase tracking-wide opacity-60">
          {EVENT.name} · {EVENT.date}
        </p>
        <h1 className="text-3xl font-bold leading-tight">Você aparece em {photos.length} momentos da noite</h1>
        <button
          onClick={() => {
            setBundle(true);
            checkout();
          }}
          className="w-full rounded-2xl bg-violet-600 p-4 text-left text-white"
        >
          <div className="text-lg font-bold">Levar todas por {brl(BUNDLE_PRICE)}</div>
          <div className="text-sm opacity-80">
            Economia de {brl(full - BUNDLE_PRICE)} · alta resolução, sem marca d’água
          </div>
        </button>
        <NotMeNotice {...props} />
      </div>

      <div className="mt-8 px-4">
        <h2 className="text-lg font-semibold">Ou escolha avulsas · {brl(PRICE_PER_PHOTO)} cada</h2>
        <ol className="mt-3 space-y-6 border-l-2 border-zinc-200 pl-4 dark:border-zinc-800">
          {moments.map((m) => (
            <li key={m}>
              <div className="-ml-[1.4rem] flex items-center gap-2">
                <span className="h-3 w-3 rounded-full bg-violet-500" />
                <span className="font-semibold">{m}</span>
              </div>
              <div className="mt-2 flex gap-2 overflow-x-auto">
                {photos
                  .filter((p) => p.moment === m)
                  .map((p) => {
                    const on = !bundle && selected.has(p.id);
                    return (
                      <div key={p.id} className="w-36 shrink-0">
                        <div className="relative overflow-hidden rounded-lg">
                          <FakePhoto photo={p} className="aspect-square" />
                          <div className="absolute right-1 top-1">
                            <PhotoMenu photo={p} {...props} />
                          </div>
                        </div>
                        <div className="mt-1 flex items-center justify-between text-xs">
                          <span className="opacity-60">{p.time}</span>
                          <button
                            onClick={() => {
                              if (bundle) setBundle(false);
                              toggleSelected(p.id);
                            }}
                            className={`rounded-full px-2 py-0.5 font-medium ${on ? "bg-violet-600 text-white" : "border border-zinc-300 dark:border-zinc-700"}`}
                          >
                            {on ? "✓ escolhida" : "adicionar"}
                          </button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 px-4">
        <AlertsCard {...props} />
      </div>
      <CheckoutBar {...props} />
    </div>
  );
}
