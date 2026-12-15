import type {
  ObservationGroupGenus,
  ObservationGroupSpecies,
  TaxonSpecies,
} from "@birdman/shared-types";

/**
 * Combines multiple lists of class names into a single space-separated string.
 * - Accepts strings with multiple classes separated by spaces.
 * - Ignores falsy values (null, undefined, empty strings).
 * - Removes duplicate class names.
 * - Trims extra spaces.
 *
 * @param classLists - Multiple strings or arrays of strings containing class names.
 * @returns A single string with unique class names separated by a single space.
 */
export function combineClassNames(...classLists: Array<string | undefined | null>): string {
    const classSet = new Set<string>();

    for (const list of classLists) {
        if (typeof list === "string" && list.trim()) {
            // Split by whitespace and filter out empty strings
            list
                .trim()
                .split(/\s+/)
                .forEach(cls => classSet.add(cls));
        }
    }

    return Array.from(classSet).join(" ");
}

const shortDateFormatter = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
});

export function formatShortDate(date: string | Date): string {
    return shortDateFormatter.format(new Date(date));
}

export function cleanFamilyGenera(
  relatedGenera: ObservationGroupGenus[],
  genera: { taxonId: string; familyId: string }[],
  familyId: string,
  keepExcluded: boolean,
) {
  return relatedGenera.filter((genus) =>
    genera.find((item) => item.taxonId === genus.genusId)?.familyId !== familyId ||
    (keepExcluded && genus.excluded),
  );
}

export function cleanChildSpecies(
  relatedSpecies: ObservationGroupSpecies[],
  taxonSpecies: TaxonSpecies[],
  parent: { rank: "family" | "genus"; taxonId: string },
  keepExcluded: boolean,
) {
  return relatedSpecies.filter((species) => {
    const taxon = taxonSpecies.find((item) => item.taxonId === species.speciesId);
    const parentId = parent.rank === "family" ? taxon?.familyId : taxon?.genusId;
    return parentId !== parent.taxonId || (keepExcluded && species.excluded);
  });
}
