import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6">
      {/* Subtle radial glow in the background */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
        <div className="h-[500px] w-[500px] rounded-full bg-indigo-600/10 blur-3xl" />
      </div>

      <div className="relative flex flex-col items-center gap-6 text-center">
        {/* Logo / Badge */}
        <div className="rounded-full border border-zinc-700 bg-zinc-900 px-4 py-1.5 text-xs font-medium tracking-widest text-zinc-400 uppercase">
          Beta privada
        </div>

        {/* Title */}
        <h1 className="bg-gradient-to-br from-white via-zinc-200 to-zinc-500 bg-clip-text text-6xl font-bold tracking-tight text-transparent sm:text-7xl">
          SprintFounders
        </h1>

        {/* Subtitle */}
        <p className="max-w-sm text-lg text-zinc-400">
          Tu Equipo Fundador Artificial
        </p>

        {/* CTA */}
        <Button
          size="lg"
          className="mt-4 bg-indigo-600 px-8 text-white shadow-lg shadow-indigo-600/20 hover:bg-indigo-500 active:scale-95 transition-all duration-150"
        >
          Nuevo Workspace
        </Button>
      </div>
    </main>
  );
}

