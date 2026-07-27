import type { GroupeMusculaire } from "@/types/database.types";

/**
 * Pictogrammes originaux créés pour PHILANTHRO (pas d'images externes).
 * Un seul pictogramme générique par groupe_musculaire pour la V1.
 *
 * Architecture évolutive : si `illustrationUrl` est renseigné sur l'exercice
 * (colonne `exercises.illustration_url`), il est prioritaire et rendu comme
 * image (ou vidéo plus tard) à la place du pictogramme générique — donc il
 * suffira de renseigner cette colonne par exercice pour passer à de vraies
 * illustrations, animations ou courtes vidéos sans changer ce composant.
 */

function Figure({ children }: { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className="h-full w-full"
      fill="none"
      stroke="currentColor"
      strokeWidth={4}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const PICTOGRAMS: Record<GroupeMusculaire | "default", React.ReactNode> = {
  jambes: (
    <Figure>
      <circle cx="50" cy="18" r="9" fill="currentColor" stroke="none" />
      <path d="M50 27 L50 52 M50 52 L34 68 L34 88 M50 52 L64 62 L60 88" />
      <path d="M50 40 L30 48 M50 40 L70 34" />
    </Figure>
  ),
  poussee: (
    <Figure>
      <circle cx="24" cy="60" r="8" fill="currentColor" stroke="none" />
      <path d="M24 68 L24 82 M32 60 L70 60 M70 60 L86 46 M70 60 L84 74" />
      <path d="M24 68 L10 82" />
    </Figure>
  ),
  tirage: (
    <Figure>
      <circle cx="70" cy="30" r="8" fill="currentColor" stroke="none" />
      <path d="M70 38 L60 60 L40 66 M60 60 L74 78" />
      <path d="M40 66 L18 50 M40 66 L20 76" />
    </Figure>
  ),
  epaules: (
    <Figure>
      <circle cx="50" cy="20" r="9" fill="currentColor" stroke="none" />
      <path d="M50 29 L50 60 L38 90 M50 60 L62 90" />
      <path d="M50 36 L30 20 M50 36 L70 20" />
    </Figure>
  ),
  abdominaux: (
    <Figure>
      <circle cx="20" cy="60" r="8" fill="currentColor" stroke="none" />
      <path d="M20 68 L48 74 L80 60 M48 74 L52 90" />
      <path d="M80 60 L92 46 M80 60 L90 72" />
    </Figure>
  ),
  cardio: (
    <Figure>
      <circle cx="56" cy="16" r="9" fill="currentColor" stroke="none" />
      <path d="M56 25 L46 48 L64 56 L58 84 M46 48 L26 40 M64 56 L82 66" />
      <path d="M46 48 L30 66" />
    </Figure>
  ),
  default: (
    <Figure>
      <circle cx="50" cy="20" r="9" fill="currentColor" stroke="none" />
      <path d="M50 29 L50 66 M50 40 L28 50 M50 40 L72 50 M50 66 L36 90 M50 66 L64 90" />
    </Figure>
  ),
};

export function ExerciseIllustration({
  groupeMusculaire,
  illustrationUrl,
  className,
}: {
  groupeMusculaire: string | null;
  illustrationUrl: string | null;
  className?: string;
}) {
  if (illustrationUrl) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={illustrationUrl} alt="" className={className} />;
  }

  const key = (groupeMusculaire as GroupeMusculaire | null) ?? "default";
  const pictogram = PICTOGRAMS[key] ?? PICTOGRAMS.default;

  return (
    <div className={className}>
      <div className="flex h-full w-full items-center justify-center text-accent">
        <div className="h-4/5 w-4/5">{pictogram}</div>
      </div>
    </div>
  );
}
