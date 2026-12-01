type ExperienceDescriptionProps = {
  description: string;
  locale: "id" | "en";
};

const bulletPrefix = /^\s*(?:[•▪◦‣*-]|\d+[.)])\s*/;

export function ExperienceDescription({ description, locale }: ExperienceDescriptionProps) {
  const lines = description
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const isBulletList = lines.length > 1 && lines.every((line) => bulletPrefix.test(line));

  if (isBulletList) {
    const items = lines.map((line) => line.replace(bulletPrefix, ""));
    const visibleItems = items.slice(0, 3);
    const hiddenItems = items.slice(3);

    return (
      <div className="experience-description">
        <ul className="experience-responsibilities">
          {visibleItems.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
        </ul>
        {hiddenItems.length > 0 && (
          <details className="experience-description-more">
            <summary>{locale === "en" ? `Show ${hiddenItems.length} more` : `Lihat ${hiddenItems.length} lainnya`}</summary>
            <div className="experience-description-scroll">
              <ul className="experience-responsibilities">
                {hiddenItems.map((item, index) => <li key={`${index + 3}-${item}`}>{item}</li>)}
              </ul>
            </div>
          </details>
        )}
      </div>
    );
  }

  const preview = description.trim().slice(0, 220);
  const needsExpansion = description.trim().length > preview.length;

  return (
    <div className="experience-description">
      <p>{needsExpansion ? `${preview.trimEnd()}…` : description}</p>
      {needsExpansion && (
        <details className="experience-description-more">
          <summary>{locale === "en" ? "Read full description" : "Baca deskripsi lengkap"}</summary>
          <div className="experience-description-scroll">
            <p>{description}</p>
          </div>
        </details>
      )}
    </div>
  );
}
