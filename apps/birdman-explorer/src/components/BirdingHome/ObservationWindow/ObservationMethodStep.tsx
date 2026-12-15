import { Button, ObservationGroupCard } from "@birdman/shared-ui";
import type { ObservationWindowFilterState } from "./ObservationWindow";
import type { ObservationGroupSummary } from "@birdman/shared-types";

interface ObserveBirdsStepProps {
  goToStep: (step: number) => void;
  filterState: ObservationWindowFilterState;
  setFilterState: (filterState: ObservationWindowFilterState) => void;
  observationGroups: ObservationGroupSummary[];
}

interface KnownActivityFilter {
  id: string;
  label: string;
}

const ObserveBirdsStep = ({
  goToStep,
  filterState,
  setFilterState,
  observationGroups,
}: ObserveBirdsStepProps) => {
  const knownActivityFilters: KnownActivityFilter[] = [
    { id: "d7560486-542e-4034-ba96-395e577e50db", label: "Perching" },
    { id: "cac95a6d-5145-451e-95bb-e9d42386e25c", label: "Soaring" },
    { id: "3d9736d4-a0f8-4f62-9e8f-ab98b999a9be", label: "Swimming" },
  ];

  const handleObservationGroupPress = (groupId: string) => {
    const groupIsSelected = filterState.observationGroupIds.includes(groupId);
    if (groupIsSelected) {
      setFilterState({
        ...filterState,
        observationGroupIds: filterState.observationGroupIds.filter(
          (id) => id !== groupId,
        ),
      });
    } else {
      setFilterState({
        ...filterState,
        observationGroupIds: [...filterState.observationGroupIds, groupId],
      });
    }
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <div>
          <Button variant="textButton" onClick={() => goToStep(1)}>
            Back
          </Button>
        </div>
        <div>
          Filter Groups: {filterState.observationGroupIds.length}  Filter Families: {filterState.families.length}
        </div>
      </div>

      <div id="filter-activity">
        <h2>Observe by Activity</h2>
        <div className="flex flex-wrap gap-4 py-4 align-middle justify-center">
          {knownActivityFilters.map((filter) => (
            <div key={filter.id}>
              <input
                type="checkbox"
                id={filter.id}
                name="activity"
                value={filter.label}
              />
              <label htmlFor={filter.id}>{filter.label}</label>
            </div>
          ))}
        </div>
      </div>
      <div id="filter-observation-group">
        <h2>Observe by Observation Group</h2>
        <div className="flex flex-wrap gap-4 py-4 align-middle justify-center">
          {observationGroups.map((group) => (
            <ObservationGroupCard
              key={group.observationGroupId}
              observationGroup={group}
              isSelected={filterState.observationGroupIds.includes(
                group.observationGroupId,
              )}
              observationGroupPressHandler={() =>
                handleObservationGroupPress(group.observationGroupId)
              }
            />
          ))}
        </div>
      </div>
      <div className="flex gap-4 justify-end">
        <Button variant="tertiary" onClick={() => goToStep(4)}>
          Identify Species
        </Button>
        <Button onClick={() => goToStep(3)}>Next</Button>
      </div>
    </div>
  );
};

export default ObserveBirdsStep;
