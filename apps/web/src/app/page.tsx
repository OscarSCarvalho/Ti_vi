import { SEARCH_WINDOW_DAYS_DEFAULT } from "@eu-tivi/shared";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-4 text-center">
      <h1 className="text-4xl font-semibold tracking-tight">eu_tivi</h1>
      <p className="max-w-md text-lg text-zinc-600 dark:text-zinc-400">
        Encontre as fotos em que você aparece nos eventos que frequenta.
      </p>
      <p className="text-sm text-zinc-500">
        As fotos de cada evento ficam disponíveis por {SEARCH_WINDOW_DAYS_DEFAULT} dias.
      </p>
    </main>
  );
}
