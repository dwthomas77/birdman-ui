import { useState } from "react";
import { Button } from "@birdman/shared-ui";
import type {
  TaxonFamily,
  ObservationGroupSummary,
} from "@birdman/shared-types";
import type { ObservationWindowFilterState } from "./ObservationWindow";
import { SelectInput, TextInput, type SelectOption } from "@birdman/shared-ui";
import BirdFamilyCard from "./BirdFamilyCard";

interface FilterBirdsStepProps {
  goToStep: (step: number) => void;
  taxonFamilies: TaxonFamily[];
  observationGroups: ObservationGroupSummary[];
  filterState: ObservationWindowFilterState;
  setFilterState: (filterState: ObservationWindowFilterState) => void;
}

const FilterBirdsStep = ({
  goToStep,
  taxonFamilies,
  observationGroups,
  filterState,
  setFilterState,
}: FilterBirdsStepProps) => {
  const [search, setSearch] = useState("");
  const filteredObservationGroups = observationGroups.filter((group) =>
    filterState.observationGroupIds.includes(group.observationGroupId),
  );

  const filteredMappedFamilies = [
    ...new Map(
      filteredObservationGroups.map((family) => [family.familyId, family]),
    ).values(),
  ];

  const filteredTaxonFamilies = filteredMappedFamilies?.length
    ? taxonFamilies.filter((family) =>
        filteredMappedFamilies.some(
          (mapped) => mapped.familyId === family.taxonId,
        ),
      )
    : taxonFamilies;

  const searchTerm = search.trim().toLowerCase();
  const visibleTaxonFamilies = filteredTaxonFamilies.filter(
    (family) =>
      family.name.toLowerCase().includes(searchTerm) ||
      family.taxonId.toLowerCase().includes(searchTerm),
  );

  const mappedObservationGroupOptions = observationGroups.map((group): SelectOption => ({
    value: group.observationGroupId,
    label: group.name,
  }));

  const selectedObservationGroupOptions = filterState?.observationGroupIds?.length
    ? mappedObservationGroupOptions.filter((option) =>
        filterState.observationGroupIds.includes(option.value),
      )
    : [];

  return (
    <div>
<div className="flex justify-between">
        <div>
          <Button variant="textButton" onClick={() => goToStep(2)}>
            Back
          </Button>
        </div>
        <div>
          Filter Groups: {filterState.observationGroupIds.length}  Filter Families: {filterState.families.length}
        </div>
      </div>
      <div className="flex gap-4 bg-slate-800">
        <div className="w-[80%] mx-auto">
          <label className="text-sm text-gray-400">OBSERVATION GROUPS:</label>
          <SelectInput
            options={mappedObservationGroupOptions}
            defaultValue={selectedObservationGroupOptions}
            isMulti
            onChange={(selectedOptions: unknown) => {
              setFilterState({
                ...filterState,
                observationGroupIds: (selectedOptions as SelectOption[]).map(
                  (option) => option.value,
                ),
              });
            }}
          />
        </div>
        <div className="w-[80%] mx-auto">
          <TextInput
            inputId="filter-families"
            label="Filter Families"
            value={search}
            onChangeHandler={setSearch}
          />
        </div>
      </div>
      <div
        style={{ height: "350px", overflow: "hidden" }}
        className="flex flex-wrap gap-4 py-4 align-middle justify-center mt-2"
      >
        {visibleTaxonFamilies.map((family) => (
          <BirdFamilyCard
            key={family.taxonId}
            taxon={family}
            isSelected={filterState.families.includes(family.taxonId)}
            taxonPressHandler={(taxon) => {
              const isSelected = filterState.families.includes(taxon.taxonId);
              setFilterState({
                ...filterState,
                families: isSelected
                  ? filterState.families.filter((id) => id !== taxon.taxonId)
                  : [...filterState.families, taxon.taxonId],
              });
            }}
          />
        ))}
      </div>
      <div className="mt-2">
        <Button variant="tertiary" onClick={() => goToStep(5)}>
          Record Family
        </Button>
        <Button variant="primary" onClick={() => goToStep(4)}>
          Identify Species
        </Button>
      </div>
    </div>
  );
};

export default FilterBirdsStep;
