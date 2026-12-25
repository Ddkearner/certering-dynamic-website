import { FileText, ShieldCheck, Users, ChefHat, Award, Utensils } from 'lucide-react';
import { useSiteConfig } from '../context/SiteConfigContext';
import { SmartImage } from '../components/SmartImage';

export function AboutPage() {
  const { config } = useSiteConfig();
  const { about, brand } = config;

  const teamMembers = about.teamMembers || [];
  const leadMember = teamMembers.find((m) => m.isLead) || teamMembers[0];
  const otherMembers = teamMembers.filter((m) => m.id !== leadMember?.id);

  return (
    <div className="warm-canvas-bg">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16 space-y-16">
        {/* SECTION 1: GALA-STYLE INTRO SPLIT */}
        <section className="space-y-8">
          <div className="text-center space-y-2">
            <h1 className="font-display-script text-4xl text-[var(--site-ink)] sm:text-5xl">
              {about.heading}
            </h1>
            <p className="text-sm font-semibold text-[var(--site-accent)]">{brand.tagline}</p>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-12">
            {about.introImage ? (
              <div className="lg:col-span-5">
                <SmartImage
                  src={about.introImage}
                  alt={brand.name}
                  wrapperClassName="rounded-2xl border border-[#ECE7DE] shadow-xs"
                  className="aspect-[4/3] w-full object-cover"
                />
              </div>
            ) : null}

            <div className={`${about.introImage ? 'lg:col-span-7' : 'lg:col-span-12 max-w-4xl mx-auto'} space-y-4 text-sm leading-relaxed text-[#4B5563] sm:text-base`}>
              {about.introParagraphs.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </section>

        {/* SECTION 2: MD PLEDGE */}
        <blockquote className="rounded-2xl border border-[#ECE7DE] bg-[var(--site-warm-tint)] p-6 sm:p-8">
          <p className="text-base font-medium leading-relaxed text-[var(--site-ink)] sm:text-lg">
            “{about.founderQuote}”
          </p>
          <footer className="mt-3 text-xs font-bold uppercase tracking-wider text-[var(--site-accent)]">
            — {about.founderName} ({about.founderRole})
          </footer>
        </blockquote>

        {/* SECTION 3: OUR SERVICES + 3-COL MISSION / VALUES / QUALITY (Gala Layout) */}
        <section className="space-y-8">
          <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 text-center sm:p-8 space-y-2">
            <h2 className="font-display-script text-3xl text-[var(--site-ink)] sm:text-4xl">
              {about.ourServicesTitle}
            </h2>
            <p className="mx-auto max-w-3xl text-sm leading-relaxed text-[#4B5563] sm:text-base">
              {about.ourServicesText}
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 text-center space-y-2.5">
              <h2 className="font-display-script text-3xl text-[var(--site-ink)]">
                {about.ourMissionTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#4B5563]">{about.ourMissionText}</p>
            </div>
            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 text-center space-y-2.5">
              <h2 className="font-display-script text-3xl text-[var(--site-ink)]">
                {about.ourValuesTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#4B5563]">{about.ourValuesText}</p>
            </div>
            <div className="rounded-2xl border border-[#ECE7DE] bg-white p-6 text-center space-y-2.5">
              <h2 className="font-display-script text-3xl text-[var(--site-ink)]">
                {about.qualityTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#4B5563]">{about.qualityText}</p>
            </div>
          </div>
        </section>

        {/* SECTION 4: OFFICIAL CERTIFICATIONS & HYGIENE PROOFS */}
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-[var(--site-ink)]">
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
                  <p className="text-xs font-semibold text-[var(--site-ink)]">
                    {cred.certNumber}
                  </p>
                  <p className="text-xs text-[#6B7280]">Valid / Status: {cred.validTill}</p>
                  <p className="text-xs leading-relaxed text-[#4B5563]">{cred.detail}</p>
                </div>
                {cred.pdfUrl && (
                  <a
                    href={cred.pdfUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--site-accent)] hover:underline"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>View Official Certificate (PDF)</span>
                  </a>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 5: OUR TEAM & SCALE (Gala Lead + Members + 4 Circular Stat Icons) */}
        <section className="space-y-8 rounded-2xl border border-[#ECE7DE] bg-white p-6 sm:p-8">
          <div className="text-center space-y-2">
            <h2 className="font-display-script text-4xl text-[var(--site-ink)]">
              {about.teamHeading}
            </h2>
            <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#4B5563]">
              {about.teamDescription}
            </p>
          </div>

          {leadMember && (
            <div className="space-y-6">
              <div className="mx-auto max-w-xs overflow-hidden rounded-2xl border-2 border-[var(--site-accent)] bg-[var(--site-warm-tint)] text-center">
                {leadMember.image ? (
                  <SmartImage
                    src={leadMember.image}
                    alt={leadMember.name}
                    className="aspect-square w-full object-cover"
                  />
                ) : (
                  <div className="flex h-36 items-center justify-center bg-[var(--site-warm-tint)]">
                    <Users className="h-12 w-12 text-[var(--site-accent)]" />
                  </div>
                )}
                <div className="bg-[var(--site-ink)] px-4 py-3 text-white">
                  <p className="text-sm font-bold">{leadMember.name}</p>
                  <p className="text-[11px] text-white/80">{leadMember.role}</p>
                </div>
              </div>

              {otherMembers.length > 0 && (
                <div className="flex flex-wrap justify-center gap-4">
                  {otherMembers.map((member) => (
                    <div
                      key={member.id}
                      className="w-44 overflow-hidden rounded-xl border border-[#ECE7DE] bg-white text-center"
                    >
                      {member.image ? (
                        <SmartImage
                          src={member.image}
                          alt={member.name}
                          className="aspect-square w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-28 items-center justify-center bg-[var(--site-warm-tint)]">
                          <ChefHat className="h-9 w-9 text-[var(--site-accent)]" />
                        </div>
                      )}
                      <div className="bg-[var(--site-ink)] px-3 py-2 text-white">
                        <p className="truncate text-xs font-bold">{member.name}</p>
                        <p className="truncate text-[10px] text-white/75">{member.role}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 pt-2 sm:grid-cols-4">
            {about.teamStats.map((st, idx) => (
              <div
                key={st.role}
                className="flex flex-col items-center rounded-2xl border border-[#ECE7DE] bg-[var(--site-warm-tint)] p-5 text-center space-y-2"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--site-accent)] bg-white text-[var(--site-ink)]">
                  {idx === 0 && <CalendarIcon />}
                  {idx === 1 && <Award className="h-5 w-5 text-[var(--site-accent)]" />}
                  {idx === 2 && <Users className="h-5 w-5 text-[var(--site-accent)]" />}
                  {idx >= 3 && <Utensils className="h-5 w-5 text-[var(--site-accent)]" />}
                </div>
                <p className="text-2xl font-extrabold text-[var(--site-accent)]">{st.count}</p>
                <p className="text-xs font-semibold text-[#4B5563]">{st.role}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

function CalendarIcon() {
  return <Award className="h-5 w-5 text-[var(--site-accent)]" />;
}
