import { useState } from "react";
import type {
  User,
  Location,
  TaxonFamily,
  ObservationGroupSummary,
} from "@birdman/shared-types";
import { Stepper } from "@birdman/shared-ui";
import {
  GoBirdingStep,
  ObservationMethodStep,
  FilterBirdsStep,
  IdentifyBirdStep,
  RecordStep,
} from ".";
import { taxonData } from "@birdman/shared-data";
import { getObservationGroups } from "../../../api/birdApi";
import { useQuery } from "@tanstack/react-query";

interface ObservationWindowProps {
  currentLocation: Location;
  currentDate: Date;
  activeJournalId: string;
  user: User;
}

type ObservationSteps =
  | "Go Birding"
  | "Observation Method"
  | "Filter Birds"
  | "Identify Bird"
  | "Record in Journal";

export interface ObservationWindowFilterState {
  observationGroupIds: string[];
  families: string[];
}

const defaultObservationWindowFilterState: ObservationWindowFilterState = {
  observationGroupIds: [],
  families: [],
};

const tabStyles = {
  container: "border-b border-gray-400 hover:border-gray-300",
  activeContainer: "border-b border-gray-300",
  tab: "cursor-pointer text-gray-400 hover:text-gray-300 px-4",
  activeTab: "text-gray-300 px-4",
  contentParent: "relative",
  activeContent: "block w-full",
  inactiveContent: "hidden",
};

const ObservationWindow = ({
  currentLocation,
  currentDate,
  activeJournalId,
  user,
}: ObservationWindowProps) => {
  const OBSERVE_STEPS: ObservationSteps[] = [
    "Go Birding",
    "Observation Method",
    "Filter Birds",
    "Identify Bird",
    "Record in Journal",
  ];
  const [activeStep, setActiveStep] = useState<number>(1);
  const taxonFamilies = taxonData.families as TaxonFamily[];
  const [filterState, setFilterState] = useState<ObservationWindowFilterState>(
    defaultObservationWindowFilterState,
  );
  const {
    data: observationGroups = [],
    isPending,
    error,
  } = useQuery<ObservationGroupSummary[]>({
    queryKey: ["observationGroups"],
    queryFn: getObservationGroups,
  });

  return (
    <div>
      <Stepper activeStep={activeStep} steps={OBSERVE_STEPS} className="mb-2" />
      {isPending && <div>Loading observation groups...</div>}
      {error && <div>Error loading observation groups</div>}
      {!isPending && !error && (
        <div className={tabStyles.contentParent}>
          {activeStep === 1 && (
            <div className={tabStyles.activeContent}>
              <GoBirdingStep
                currentLocation={currentLocation}
                currentDate={currentDate}
                activeJournalId={activeJournalId}
                user={user}
                goToStep={setActiveStep}
              />
            </div>
          )}
          {activeStep === 2 && (
            <div className={tabStyles.activeContent}>
              <ObservationMethodStep
                goToStep={setActiveStep}
                filterState={filterState}
                setFilterState={setFilterState}
                observationGroups={observationGroups}
              />
            </div>
          )}
          {activeStep === 3 && (
            <div className={tabStyles.activeContent}>
              <FilterBirdsStep
                goToStep={setActiveStep}
                taxonFamilies={taxonFamilies}
                observationGroups={observationGroups}
                filterState={filterState}
                setFilterState={setFilterState}
              />
            </div>
          )}
          {activeStep === 4 && (
            <div className={tabStyles.activeContent}>
              <IdentifyBirdStep goToStep={setActiveStep} />
            </div>
          )}
          {activeStep === 5 && (
            <div className={tabStyles.activeContent}>
              <RecordStep goToStep={setActiveStep} />
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ObservationWindow;
