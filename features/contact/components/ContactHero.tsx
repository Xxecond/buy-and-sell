import { Clock3, MessageCircle, ShieldCheck } from "lucide-react";

export function ContactHero() {
  return (
    <section className="relative isolate overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-emerald-800">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute -right-20 -top-24 h-80 w-80 rounded-full bg-emerald-400/20 blur-3xl" />
        <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100 backdrop-blur-sm">
            <MessageCircle size={16} />
            We&apos;re here to help
          </div>

          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
            Let&apos;s Talk
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-emerald-50/80 sm:text-lg sm:leading-8">
            Have a question about an order, need help finding something, or want
            to learn more about Shoply? We&apos;d love to hear from you.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3 text-sm text-emerald-50/90">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2">
              <Clock3 size={16} />
              Friendly support
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2">
              <ShieldCheck size={16} />
              Here for your peace of mind
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
