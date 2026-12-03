import { ContactHero } from "@/features/contact/components/ContactHero";
import { ContactInfoColumn } from "@/features/contact/components/ContactInfoColumn";
import { ContactForm } from "@/features/contact/components/ContactForm";
import { ContactTrustSection } from "@/features/contact/components/ContactTrustSection";

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-gray-50">
      <ContactHero />

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10">
          <ContactInfoColumn />

          <div className="h-fit rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8">
            <ContactForm />
          </div>
        </div>
      </section>

      <ContactTrustSection />
    </main>
  );
}
