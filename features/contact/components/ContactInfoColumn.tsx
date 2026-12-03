import { ArrowRight, Headphones } from "lucide-react";
import { CONTACT_INFO, SUPPORT_TOPICS } from "../constants/contact-data";

export function ContactInfoColumn() {
  return (
    <div className="space-y-8">
      <div>
        <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
          <Headphones size={17} />
          Contact information
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
          We&apos;re only a message away.
        </h2>
        <p className="mt-3 leading-7 text-gray-600">
          Choose the contact method that works best for you. Our team is ready
          to help with your Shoply experience.
        </p>
      </div>

      {/* Contact Cards */}
      <div className="space-y-4">
        {CONTACT_INFO.map((item) => {
          const Icon = item.icon;
          return (
            <a
              key={item.title}
              href={item.href}
              className="group flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md sm:p-6"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 transition group-hover:bg-emerald-100">
                <Icon size={22} />
              </div>
              <div className="min-w-0 flex-1">
                <h3 className="font-semibold text-gray-900">{item.title}</h3>
                <p className="mt-1 break-words font-medium text-emerald-700">
                  {item.value}
                </p>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  {item.description}
                </p>
              </div>
              <ArrowRight
                size={18}
                className="mt-1 shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-emerald-600"
              />
            </a>
          );
        })}
      </div>

      {/* Support Topics */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h3 className="text-lg font-bold text-gray-900">
            What can we help you with?
          </h3>
          <p className="mt-2 text-sm leading-6 text-gray-600">
            We can assist with a range of shopping-related questions.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {SUPPORT_TOPICS.map((topic) => {
            const Icon = topic.icon;
            return (
              <div
                key={topic.title}
                className="rounded-xl border border-gray-100 bg-gray-50 p-4 transition hover:border-emerald-100 hover:bg-emerald-50/50"
              >
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-white text-emerald-700 shadow-sm">
                  <Icon size={20} />
                </div>
                <h4 className="text-sm font-semibold text-gray-900">
                  {topic.title}
                </h4>
                <p className="mt-1 text-sm leading-6 text-gray-500">
                  {topic.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
