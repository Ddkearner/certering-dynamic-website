import { FileText, ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';

export function AboutPage() {
  const { config } = useSiteConfig();
  const { about } = config;

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-14">
        <section className="max-w-3xl space-y-4">
          <h1 className="text-3xl font-extrabold tracking-tight text-[#111827] sm:text-4xl">
            {about.heading}
          </h1>
          <div className="space-y-3 text-sm leading-relaxed text-[#4B5563] sm:text-base">
            {about.introParagraphs.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        <blockquote className="rounded-2xl border border-[#ECE7DE] bg-[#FFFBF2] p-6 sm:p-8">
          <p className="text-base font-medium leading-relaxed text-[#111827] sm:text-lg">
            “{about.founderQuote}”
          </p>
          <footer className="mt-3 text-xs font-bold uppercase tracking-wider text-[#D9820B]">
            — {about.founderName} ({about.founderRole})
          </footer>
        </blockquote>

        <section className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-2">
            <h2 className="text-lg font-bold text-[#111827]">{about.ourServicesTitle}</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">{about.ourServicesText}</p>
          </div>
          <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-2">
            <h2 className="text-lg font-bold text-[#111827]">{about.ourMissionTitle}</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">{about.ourMissionText}</p>
          </div>
          <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-2">
            <h2 className="text-lg font-bold text-[#111827]">{about.ourValuesTitle}</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">{about.ourValuesText}</p>
          </div>
          <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 space-y-2">
            <h2 className="text-lg font-bold text-[#111827]">{about.qualityTitle}</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">{about.qualityText}</p>
          </div>
        </section>

        <section className="space-y-5">
          <h2 className="text-xl font-bold text-[#111827] sm:text-2xl">
            Official Certifications &amp; Hygiene Proofs
          </h2>
          <div className="grid gap-5 md:grid-cols-3">
            {about.credentials.map((cred) => (
              <div
                key={cred.label}
                className="flex flex-col justify-between rounded-2xl border border-[#ECE7DE] bg-white p-5 space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#15803D]">
                    <ShieldCheck className="h-5 w-5 shrink-0" />
                    <h3 className="text-sm font-bold">{cred.label}</h3>
                  </div>
                  <p className="text-xs font-semibold text-[#111827]">
                    Certificate No: {cred.certNumber}
                  </p>
                  <p className="text-xs text-[#6B7280]">Valid till: {cred.validTill}</p>
                  <p className="text-xs leading-relaxed text-[#4B5563]">{cred.detail}</p>
                </div>
                {cred.pdfUrl && (
                  <a
                    href={cred.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9820B] hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>View Official Certificate (PDF)</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-6 rounded-2xl border border-[#ECE7DE] bg-white p-6 sm:p-8">
          <div className="max-w-3xl space-y-2">
            <h2 className="text-xl font-bold text-[#111827] sm:text-2xl">{about.teamHeading}</h2>
            <p className="text-sm leading-relaxed text-[#4B5563]">{about.teamDescription}</p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {about.teamStats.map((st) => (
              <div key={st.role} className="rounded-xl border border-[#ECE7DE] bg-[#FFFBF2] p-4">
                <p className="text-2xl font-extrabold text-[#D9820B]">{st.count}</p>
                <p className="text-xs font-medium text-[#4B5563]">{st.role}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
