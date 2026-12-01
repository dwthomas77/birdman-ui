import { useState } from "react";
import { tabStyles } from "../styles";
import { taxonData } from "@birdman/shared-data";
import { TextInput } from "@birdman/shared-ui";
import TaxonCard from "./TaxonCard";
import type {
  ObservationGroupFamily,
  ObservationGroupGenus,
  ObservationGroupSpecies,
  TaxonFamily,
  TaxonGenus,
  TaxonSpecies,
} from "@birdman/shared-types";

interface ManageObvGroupRelationshipsProps {
  relatedFamilies?: ObservationGroupFamily[];
  relatedGenera?: ObservationGroupGenus[];
  relatedSpecies?: ObservationGroupSpecies[];
  taxonPressHandler: (taxon: TaxonFamily | TaxonGenus | TaxonSpecies) => void;
  taxonSpecies: TaxonSpecies[];
}

const ManageObvGroupRelationships = (
  props: ManageObvGroupRelationshipsProps,
) => {
  const [activeTab, setActiveTab] = useState<"family" | "genus" | "species">(
    "family",
  );
  const [search, setSearch] = useState("");

  const taxonomyData: {
    families: TaxonFamily[];
    genera: TaxonGenus[];
  } = taxonData as {
    families: TaxonFamily[];
    genera: TaxonGenus[];
  };

  const { families, genera } = taxonomyData;
  const { relatedFamilies, relatedGenera, relatedSpecies, taxonSpecies } = props;

  const selectTab = (tab: "family" | "genus" | "species") => {
    if (tab !== activeTab) {
      setActiveTab(tab);
      setSearch("");
    }
  };

  const searchTerm = search.trim().toLowerCase();
  const matchesSearch = (taxon: TaxonFamily | TaxonGenus | TaxonSpecies) =>
    taxon.taxonId.toLowerCase().includes(searchTerm) ||
    taxon.name.toLowerCase().includes(searchTerm);

  const isTaxonSelected = (taxon: TaxonFamily | TaxonGenus | TaxonSpecies): boolean => {
    if (taxon.rank === "family") {
      return relatedFamilies?.some((family) => family.familyId === taxon.taxonId) ?? false;
    }
    if (taxon.rank === "genus") {
      const isFamilySelected = relatedFamilies?.some((family) => family.familyId === taxon.familyId) ?? false;
      const isGenusSelected = relatedGenera?.some((genus) => genus.genusId === taxon.taxonId && !genus.excluded) ?? false;
      const isGenusExcluded = relatedGenera?.some((genus) => genus.genusId === taxon.taxonId && genus.excluded) ?? false;
      return !isGenusExcluded && (isFamilySelected || isGenusSelected);
    }
    if (taxon.rank === "species") {
      const familyId = taxon.familyId;
      const genusId = taxon.genusId;
      const isFamilySelected = relatedFamilies?.some((family) => family.familyId === familyId) ?? false;
      const isGenusSelected = relatedGenera?.some((genus) => genus.genusId === genusId && !genus.excluded) ?? false;
      const isGenusExcluded = relatedGenera?.some((genus) => genus.genusId === genusId && genus.excluded) ?? false;
      const isSpeciesSelected = relatedSpecies?.some((species) => species.speciesId === taxon.taxonId && !species.excluded) ?? false;
      const isSpeciesExcluded = relatedSpecies?.some((species) => species.speciesId === taxon.taxonId && species.excluded) ?? false;
      
      return !isSpeciesExcluded && ((isFamilySelected && !isGenusExcluded) || isGenusSelected || isSpeciesSelected);
    }
    return false;
  };

  return (
    <div>
      <div className="flex justify-start gap-4 mb-2">
        <div
          className={
            activeTab === "family"
              ? tabStyles.activeContainer
              : tabStyles.container
          }
        >
          <button
            onClick={() => selectTab("family")}
            type="button"
            aria-pressed={activeTab === "family"}
            className={
              activeTab === "family" ? tabStyles.activeTab : tabStyles.tab
            }
          >
            Family
          </button>
        </div>
        <div
          className={
            activeTab === "genus"
              ? tabStyles.activeContainer
              : tabStyles.container
          }
        >
          <button
            onClick={() => selectTab("genus")}
            type="button"
            aria-pressed={activeTab === "genus"}
            className={
              activeTab === "genus" ? tabStyles.activeTab : tabStyles.tab
            }
          >
            Genus
          </button>
        </div>
        <div
          className={
            activeTab === "species"
              ? tabStyles.activeContainer
              : tabStyles.container
          }
        >
          <button
            onClick={() => selectTab("species")}
            type="button"
            aria-pressed={activeTab === "species"}
            className={
              activeTab === "species" ? tabStyles.activeTab : tabStyles.tab
            }
          >
            Species
          </button>
        </div>
      </div>
      <div className="mb-2 flex basis-[325px]" style={{ width: "325px" }}>
        <TextInput
          inputId="taxon-search"
          label="Search taxa"
          value={search}
          onChangeHandler={setSearch}
        />
      </div>
      <div id="families-tab" hidden={activeTab !== "family"}>
        <div className="flex flex-wrap gap-2">
          {families.filter(matchesSearch).map((familyTaxon) => (
            <TaxonCard key={familyTaxon.taxonId} taxon={familyTaxon} isSelected={isTaxonSelected(familyTaxon)} taxonPressHandler={props.taxonPressHandler} />
          ))}
        </div>
      </div>
      <div id="genera-tab" hidden={activeTab !== "genus"}>
        <div className="flex flex-wrap gap-2">
          {genera.filter(matchesSearch).map((genusTaxon) => (
            <TaxonCard key={genusTaxon.taxonId} taxon={genusTaxon} isSelected={isTaxonSelected(genusTaxon)} taxonPressHandler={props.taxonPressHandler} />
          ))}
        </div>
      </div>
      <div id="species-tab" hidden={activeTab !== "species"}>
          <div className="flex flex-wrap gap-2">
            {taxonSpecies.filter(matchesSearch).map((speciesTaxon) => (
              <TaxonCard key={speciesTaxon.taxonId} taxon={speciesTaxon} isSelected={isTaxonSelected(speciesTaxon)} taxonPressHandler={props.taxonPressHandler} />
            ))}
          </div>
      </div>
    </div>
  );
};

export default ManageObvGroupRelationships;
