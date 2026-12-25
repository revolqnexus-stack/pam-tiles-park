/** Shown in demo mode: what is needed to switch on real admin access. */
export function SetupGuide() {
  const steps = [
    {
      title: "Create a Supabase project",
      body: "Free tier is enough to start. Choose the Mumbai region for the lowest latency in Andhra Pradesh.",
    },
    {
      title: "Run the database migration",
      body: "Apply supabase/migrations/20250101000000_init.sql, then supabase/seed.sql. This creates the tables, the image bucket and the access rules.",
    },
    {
      title: "Add the environment variables",
      body: "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in Vercel (see .env.example). Never add the service role key to the website.",
    },
    {
      title: "Create staff accounts",
      body: "In Supabase, go to Authentication → Users and invite each staff member, then add their user id to the staff table. There is no public sign up.",
    },
    {
      title: "Switch the catalogue on",
      body: "Add real products in the admin, then set CATALOGUE_SOURCE=supabase so the public site shows them instead of the samples.",
    },
  ];
  return (
    <section aria-labelledby="setup-title" className="border border-line bg-chalk p-6 md:p-8">
      <h2 id="setup-title" className="heading-4">
        Switching on the real admin
      </h2>
      <p className="body-6 mt-2 max-w-2xl text-ink-soft">
        Admin access is disabled because no database is connected. Nothing on this page can be changed, and no customer data is
        stored. Five steps turn it on:
      </p>
      <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-5">
        {steps.map((s, i) => (
          <li key={s.title} className="border-t border-graphite pt-4">
            <span className="caption-4 text-ink-soft">0{i + 1}</span>
            <p className="title-4 mt-2">{s.title}</p>
            <p className="caption-5 mt-2 text-ink-soft [overflow-wrap:anywhere]">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
