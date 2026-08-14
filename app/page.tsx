const BOOKING_URL =
  "https://www.fotostudio.io/client/reservations/yvon-gras-photo?tid=123588";

const formulas = [
  {
    name: "Essentiel",
    price: "289 €",
    duration: "2h",
    description: "Pour un cocktail ou une soirée courte.",
    highlight: false,
  },
  {
    name: "Signature",
    price: "389 €",
    duration: "4h",
    description: "Le format le plus choisi pour un mariage ou une soirée d'entreprise.",
    highlight: true,
  },
  {
    name: "Héritage",
    price: "489 €",
    duration: "6h",
    description: "Présence toute la journée, pour ne rater aucun invité.",
    highlight: false,
  },
];

const options = [
  { name: "Galerie en ligne", price: "Offerte" },
  { name: "Double contour personnalisé", price: "50 €" },
  { name: "Envoi des photos par SMS", price: "29 €" },
  { name: "Livre d'or", price: "39 €" },
  { name: "Impressions supplémentaires", price: "39 €" },
  { name: "Kit accessoires", price: "29 €" },
];

const steps = [
  {
    title: "Choisissez votre date",
    text: "Consultez les créneaux disponibles et bloquez votre événement en quelques minutes.",
  },
  {
    title: "30 % d'acompte, le solde le jour J",
    text: "L'acompte confirme la réservation. Le solde se règle sur place avant le départ du matériel.",
  },
  {
    title: "Le template se construit avec vous",
    text: "Couleurs, logo, texte : le visuel final est validé avant l'événement.",
  },
  {
    title: "Installation avant l'ouverture",
    text: "Montage et test d'impression réalisés une heure avant vos invités.",
  },
];

function BookingButton({ className = "" }: { className?: string }) {
  return (
    <a
      href={BOOKING_URL}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center justify-center rounded-full bg-berry px-8 py-3 font-body text-sm font-semibold text-cream transition hover:bg-purple ${className}`}
    >
      Réserver ma date
    </a>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-cream text-dark">
      <section className="relative overflow-hidden bg-dark px-6 py-24 text-cream sm:py-32">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(217,65,143,0.35), transparent 55%), radial-gradient(circle at 80% 0%, rgba(240,131,101,0.3), transparent 50%)",
          }}
        />
        <div className="relative mx-auto max-w-3xl text-center">
          <p className="font-body text-sm font-semibold uppercase tracking-[0.2em] text-coral">
            Selfie Berry — Photobooth événementiel
          </p>
          <h1 className="mt-6 font-display text-4xl font-bold leading-tight sm:text-5xl">
            Chaque moment mérite une photo qui reste.
          </h1>
          <p className="mx-auto mt-6 max-w-xl font-body text-lg text-cream/90">
            Un photobooth avec opérateur, pas une borne qu&apos;on laisse tourner
            seule. On s&apos;occupe de vos invités du début à la fin.
          </p>
          <div className="mt-10">
            <BookingButton />
          </div>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center font-display text-3xl font-bold text-indigo">
            Trois formules, un opérateur présent toute la durée
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {formulas.map((formula) => (
              <div
                key={formula.name}
                className={`relative flex flex-col rounded-2xl border p-8 ${
                  formula.highlight
                    ? "border-berry bg-white shadow-lg shadow-berry/10"
                    : "border-dark/10 bg-white"
                }`}
              >
                {formula.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-berry px-4 py-1 font-body text-xs font-semibold text-cream">
                    Le plus réservé
                  </span>
                )}
                <h3 className="font-display text-2xl font-semibold text-dark">
                  {formula.name}
                </h3>
                <p className="mt-2 font-body text-3xl font-bold text-berry">
                  {formula.price}
                  <span className="ml-2 font-body text-base font-medium text-dark/60">
                    · {formula.duration}
                  </span>
                </p>
                <p className="mt-4 flex-1 font-body text-sm text-dark/70">
                  {formula.description}
                </p>
                <BookingButton className="mt-6" />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-display text-3xl font-bold text-indigo">
            Comment ça marche
          </h2>
          <ol className="mt-12 space-y-8">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-coral font-body text-sm font-bold text-cream">
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold text-dark">
                    {step.title}
                  </h3>
                  <p className="mt-1 font-body text-sm text-dark/70">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center font-display text-3xl font-bold text-indigo">
            Personnalisez votre séance
          </h2>
          <div className="mt-10 divide-y divide-dark/10 rounded-2xl border border-dark/10 bg-white">
            {options.map((option) => (
              <div
                key={option.name}
                className="flex items-center justify-between px-6 py-4 font-body text-sm"
              >
                <span className="text-dark">{option.name}</span>
                <span className="font-semibold text-berry">{option.price}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-purple px-6 py-16 text-cream">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-body text-lg">
            Interventions jusqu&apos;à 60 km autour d&apos;Argenton-sur-Creuse.
          </p>
        </div>
      </section>

      <section className="px-6 py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold text-indigo">
            Votre date se réserve en ligne
          </h2>
          <p className="mt-4 font-body text-dark/70">
            Créneau, formule et options se choisissent en quelques clics. La
            confirmation d&apos;acompte bloque votre date.
          </p>
          <div className="mt-8">
            <BookingButton />
          </div>
        </div>
      </section>

      <footer className="border-t border-dark/10 bg-dark px-6 py-10 text-cream">
        <div className="mx-auto flex max-w-5xl flex-col items-center gap-2 text-center font-body text-sm text-cream/70">
          <p className="font-display text-lg text-cream">Selfie Berry</p>
          <p>72 bis rue Ledru-Rollin, 36200 Argenton-sur-Creuse</p>
        </div>
      </footer>
    </main>
  );
}
