import { useMemo, useState } from "react";
import type { SetStateAction } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type {
  ObservationGroup,
  ObservationGroupRequest,
  ObservationGroupSummary,
  ObservationGroupFamily,
  ObservationGroupGenus,
  ObservationGroupSpecies,
  TaxonFamily,
  TaxonGenus,
  TaxonSpecies,
  SpeciesSummary,
} from "@birdman/shared-types";
import {
  createObservationGroup,
  getObservationGroup,
  updateObservationGroup,
  getObservationGroups,
  getSpecies,
} from "../services";
import { Form } from "./controllers/FormController";
import type { FormApi } from "./controllers/FormController";
import { ApiError } from "@birdman/shared-types";
import { useToast } from "./ToastProvider";
import { Button, LoadingSpinner, TextInput } from "@birdman/shared-ui";
import { formErrorMessage } from "../styles/formStyles";
import { tabStyles } from "../styles";
import ManageObvGroupRelationships from "./ManageObvGroupRelationships";
import { taxonData } from "@birdman/shared-data";
import { cleanChildSpecies, cleanFamilyGenera } from "../util";

const initialFormValues: ObservationGroupRequest = {
  name: "",
  parentId: "",
};

export interface AddUpdateObservationGroupFormProps {
  onSuccess?: () => void;
  mode?: "add" | "update";
  observationGroupId?: string;
}

interface ObservationGroupDraft {
  relatedFamilies: ObservationGroupFamily[];
  relatedGenera: ObservationGroupGenus[];
  relatedSpecies: ObservationGroupSpecies[];
}

type ObservationGroupWithRelationships = ObservationGroupRequest & {
  families: ObservationGroupFamily[];
  genera: ObservationGroupGenus[];
  species: ObservationGroupSpecies[];
};

export default function AddUpdateObservationGroup({
  onSuccess,
  mode = "add",
  observationGroupId,
}: AddUpdateObservationGroupFormProps) {
  const [activeTab, setActiveTab] = useState<
    "observationGroupInfo" | "observationGroupRelationships"
  >("observationGroupInfo");
  const [draft, setDraft] = useState<{
    key: string;
    value: ObservationGroupDraft;
  } | null>(null);
  const { addToast } = useToast();
  const queryClient = useQueryClient();
  const createMutation = useMutation<
    ObservationGroup,
    Error,
    ObservationGroupWithRelationships
  >({
    mutationFn: createObservationGroup,
  });
  const updateMutation = useMutation<
    ObservationGroup,
    Error,
    { data: ObservationGroupWithRelationships; observationGroupId: string }
  >({
    mutationFn: ({ data, observationGroupId: id }) =>
      updateObservationGroup(data, id),
  });
  const {
    data: observationGroupData,
    isLoading: observationGroupIsLoading,
    error: observationGroupError,
  } = useQuery<ObservationGroup>({
    queryKey: ["observationGroup", observationGroupId],
    queryFn: () => getObservationGroup(observationGroupId ?? ""),
    enabled: mode === "update" && !!observationGroupId,
  });

  const observationGroupsQuery = useQuery<ObservationGroupSummary[]>({
    queryKey: ["observationGroups"],
    queryFn: getObservationGroups,
  });

  const speciesQuery = useQuery<SpeciesSummary[]>({
    queryKey: ["species"],
    queryFn: getSpecies,
  });

  const taxonSpecies = useMemo<TaxonSpecies[]>(
    () =>
      speciesQuery.data?.map((species: SpeciesSummary) => ({
        taxonId: species.speciesName,
        name: species.localeName,
        rank: "species",
        scientificName: species?.scientificName
          ? `${species.scientificName}`
          : "",
        genusId: species.genus.genusId,
        familyId: species.family.familyId,
      })) ?? [],
    [speciesQuery.data],
  );

  if (mode === "update" && !observationGroupId) {
    return (
      <div className={formErrorMessage}>
        Observation Group ID is required to update a group.
      </div>
    );
  }
  if (observationGroupError) {
    return (
      <div className={formErrorMessage}>
        Failed to load observation group: {observationGroupError.message}
      </div>
    );
  }
  if (observationGroupsQuery.error) {
    return (
      <div className={formErrorMessage} role="alert">
        Failed to load observation groups: {observationGroupsQuery.error.message}
      </div>
    );
  }
  if (mode === "update" && speciesQuery.error) {
    return (
      <div className={formErrorMessage} role="alert">
        Failed to load species: {speciesQuery.error.message}
      </div>
    );
  }
  if (observationGroupIsLoading || observationGroupsQuery.isPending || (mode === "update" && speciesQuery.isPending)) {
    return <LoadingSpinner />;
  }

  const groupSummary = mode === "update"
    ? observationGroupsQuery.data?.find(
        (group) => group.observationGroupId === observationGroupId,
      )
    : undefined;
  if (mode === "update" && !groupSummary) {
    return (
      <div className={formErrorMessage} role="alert">
        Observation group relationships were not found.
      </div>
    );
  }
  if (
    mode === "update" &&
    groupSummary &&
    (!Array.isArray(groupSummary.families) ||
      !Array.isArray(groupSummary.genera) ||
      !Array.isArray(groupSummary.species))
  ) {
    return (
      <div className={formErrorMessage} role="alert">
        Observation group relationship data is incomplete.
      </div>
    );
  }

  const initialSpecies: ObservationGroupSpecies[] = [];
  if (mode === "update" && groupSummary) {
    for (const relationship of groupSummary.species) {
      const species = speciesQuery.data?.find(
        (item) => item.speciesId === relationship.speciesId,
      );
      if (!species) {
        return (
          <div className={formErrorMessage} role="alert">
            Species with ID {relationship.speciesId} was not found.
          </div>
        );
      }
      initialSpecies.push({ ...relationship, speciesId: species.speciesName });
    }
  }
  const initialDraft: ObservationGroupDraft = {
    relatedFamilies: groupSummary?.families ?? [],
    relatedGenera: groupSummary?.genera ?? [],
    relatedSpecies: initialSpecies,
  };
  const draftKey = `${mode}:${observationGroupId ?? ""}`;
  const { relatedFamilies, relatedGenera, relatedSpecies } =
    draft?.key === draftKey ? draft.value : initialDraft;

  const updateDraft = <K extends keyof ObservationGroupDraft>(
    key: K,
    action: SetStateAction<ObservationGroupDraft[K]>,
  ) => {
    setDraft((current) => {
      const value = current?.key === draftKey ? current.value : initialDraft;
      return {
        key: draftKey,
        value: {
          ...value,
          [key]: typeof action === "function" ? action(value[key]) : action,
        },
      };
    });
  };
  const setRelatedFamilies = (action: SetStateAction<ObservationGroupFamily[]>) =>
    updateDraft("relatedFamilies", action);
  const setRelatedGenera = (action: SetStateAction<ObservationGroupGenus[]>) =>
    updateDraft("relatedGenera", action);
  const setRelatedSpecies = (action: SetStateAction<ObservationGroupSpecies[]>) =>
    updateDraft("relatedSpecies", action);

  const defaultFormValues: ObservationGroupRequest =
    mode === "update" && observationGroupData
      ? {
          name: observationGroupData.name,
          parentId: observationGroupData.parentId || "",
        }
      : initialFormValues;

  const handleSubmit = async (
    values: ObservationGroupRequest,
    formApi: FormApi<ObservationGroupRequest>,
  ) => {
    try {
      const speciesData = speciesQuery.data;
      if (!speciesData) {
        throw new Error("Species must be loaded before saving relationships.");
      }
      const groupRequestData: ObservationGroupWithRelationships = {
        ...values,
        families: relatedFamilies,
        genera: relatedGenera,
        species: relatedSpecies.map((relationship) => {
          const species = speciesData.find(
            (item) => item.speciesName === relationship.speciesId,
          );
          if (!species) {
            throw new Error(`Species ${relationship.speciesId} was not found.`);
          }
          return { ...relationship, speciesId: species.speciesId };
        }),
      };
      const group =
        mode === "update" && observationGroupId
          ? await updateMutation.mutateAsync({
              data: groupRequestData,
              observationGroupId,
            })
          : await createMutation.mutateAsync(groupRequestData);

      addToast(
        `Observation Group "${group.name}" ${mode === "update" ? "updated" : "added"} successfully.`,
        { type: "success", duration: 3500 },
      );
      formApi.clearAllErrors();
      formApi.resetValues();
      setDraft(null);
      await queryClient.invalidateQueries({ queryKey: ["observationGroups"] });
      if (observationGroupId) {
        await queryClient.invalidateQueries({ queryKey: ["observationGroup", observationGroupId] });
      }
      onSuccess?.();
    } catch (error) {
      if (error instanceof ApiError) {
        formApi.setErrors({ form: error.detail, ...error.errors });
      } else {
        const message =
          error instanceof Error
            ? error.message
            : "An unexpected error occurred.";
        formApi.setError("form", message);
        addToast(
          `Failed to ${mode === "update" ? "update" : "add"} observation group.`,
          {
            type: "error",
            duration: 3500,
          },
        );
      }
    }
  };

  const { genera } = taxonData;

  const clearFamilyChildren = (familyId: string, keepExcluded: boolean) => {
    setRelatedGenera((current) =>
      cleanFamilyGenera(current, genera, familyId, keepExcluded),
    );
    setRelatedSpecies((current) =>
      cleanChildSpecies(
        current,
        taxonSpecies,
        { rank: "family", taxonId: familyId },
        keepExcluded,
      ),
    );
  };

  const clearGenusChildren = (genusId: string, keepExcluded: boolean) => {
    setRelatedSpecies((current) =>
      cleanChildSpecies(
        current,
        taxonSpecies,
        { rank: "genus", taxonId: genusId },
        keepExcluded,
      ),
    );
  };

  const handlePressTaxon = (taxon: TaxonFamily | TaxonGenus | TaxonSpecies) => {
    if (taxon.rank === "family") {
      const isSelected =
        relatedFamilies?.some((family) => family.familyId === taxon.taxonId) ??
        false;
      if (isSelected) {
        // Deselect the family
        setRelatedFamilies(
          relatedFamilies.filter((family) => family.familyId !== taxon.taxonId),
        );
        clearFamilyChildren(taxon.taxonId, false);
      } else {
        const observationGroupFamilyData: ObservationGroupFamily = {
          familyId: taxon.taxonId,
        };
        // Select the family
        setRelatedFamilies([...relatedFamilies, observationGroupFamilyData]);
        clearFamilyChildren(taxon.taxonId, true);
      }
    }
    if (taxon.rank === "genus") {
      const isFamilySelected =
        relatedFamilies?.some((family) => family.familyId === taxon.familyId) ??
        false;
      const isGenusSelected =
        relatedGenera?.some(
          (genus) => genus.genusId === taxon.taxonId && !genus.excluded,
        ) ?? false;
      const isGenusExcluded =
        relatedGenera?.some(
          (genus) => genus.genusId === taxon.taxonId && genus.excluded,
        ) ?? false;
      if (isGenusExcluded) {
        setRelatedGenera([
          ...relatedGenera.filter((genus) => genus.genusId !== taxon.taxonId),
          ...(!isFamilySelected ? [{ genusId: taxon.taxonId }] : []),
        ]);
        clearGenusChildren(taxon.taxonId, true);
      } else if (isGenusSelected || isFamilySelected) {
        setRelatedGenera([
          ...relatedGenera.filter((genus) => genus.genusId !== taxon.taxonId),
          ...(isFamilySelected
            ? [{ genusId: taxon.taxonId, excluded: true }]
            : []),
        ]);
        clearGenusChildren(taxon.taxonId, false);
      } else {
        setRelatedGenera([...relatedGenera, { genusId: taxon.taxonId }]);
        clearGenusChildren(taxon.taxonId, true);
      }
    }
    if (taxon.rank === "species") {
      const isFamilySelected =
        relatedFamilies?.some((family) => family.familyId === taxon.familyId) ??
        false;
      const isGenusSelected =
        relatedGenera?.some(
          (genus) => genus.genusId === taxon.genusId && !genus.excluded,
        ) ?? false;
      const isGenusExcluded =
        relatedGenera?.some(
          (genus) => genus.genusId === taxon.genusId && genus.excluded,
        ) ?? false;
      const isSpeciesSelected =
        relatedSpecies?.some(
          (species) => species.speciesId === taxon.taxonId && !species.excluded,
        ) ?? false;
      const isSpeciesExcluded =
        relatedSpecies.some((species) =>
          species.speciesId === taxon.taxonId && species.excluded,
        );
      if (isSpeciesExcluded) {
        setRelatedSpecies([
          ...relatedSpecies.filter(
            (species) => species.speciesId !== taxon.taxonId,
          ),
          ...(!isGenusSelected && (!isFamilySelected || isGenusExcluded)
            ? [{ speciesId: taxon.taxonId }]
            : []),
        ]);
      } else if (isGenusSelected || (isFamilySelected && !isGenusExcluded)) {
        setRelatedSpecies([
          ...relatedSpecies.filter(
            (species) => species.speciesId !== taxon.taxonId,
          ),
          { speciesId: taxon.taxonId, excluded: true },
        ]);
      } else if (isSpeciesSelected) {
        setRelatedSpecies(
          relatedSpecies.filter(
            (species) => species.speciesId !== taxon.taxonId,
          ),
        );
      } else {
        const observationGroupSpeciesData: ObservationGroupSpecies = {
          speciesId: taxon.taxonId,
        };
        setRelatedSpecies([...relatedSpecies, observationGroupSpeciesData]);
      }
    }
  };

  const parentGroups =
    observationGroupsQuery.data?.filter(
      (g) => g.observationGroupId !== observationGroupId,
    ) || [];

  return (
    <div className="flex flex-col gap-1 min-w-[700px] overflow-y-auto mb-2 pr-2">
      <div className="justify-between items-center w-full flex">
        <h2 className="text-lg font-semibold uppercase tracking-wide">
          {mode === "update"
            ? "UPDATE OBSERVATION GROUP"
            : "ADD OBSERVATION GROUP"}
        </h2>
        <div className="flex justify-end gap-4 mb-2 pr-2">
          <div
            className={
              activeTab === "observationGroupInfo"
                ? tabStyles.activeContainer
                : tabStyles.container
            }
          >
            <button
              onClick={() => setActiveTab("observationGroupInfo")}
              type="button"
              aria-pressed={activeTab === "observationGroupInfo"}
              className={
                activeTab === "observationGroupInfo"
                  ? tabStyles.activeTab
                  : tabStyles.tab
              }
            >
              Group Info
            </button>
          </div>
          <div
            className={
              activeTab === "observationGroupRelationships"
                ? tabStyles.activeContainer
                : tabStyles.container
            }
          >
            <button
              onClick={() => setActiveTab("observationGroupRelationships")}
              type="button"
              aria-pressed={activeTab === "observationGroupRelationships"}
              className={
                activeTab === "observationGroupRelationships"
                  ? tabStyles.activeTab
                  : tabStyles.tab
              }
            >
              Relationships
            </button>
          </div>
        </div>
      </div>
      <div>
        <Form<ObservationGroupRequest>
          key={draftKey}
          initialValues={defaultFormValues}
          onSubmit={handleSubmit}
        >
          {({ values, errors, setValue, isSubmitting }) => (
            <div className="flex flex-col gap-2">
              {errors.form && (
                <div className={formErrorMessage}>{errors.form}</div>
              )}
              <div id="fields" hidden={activeTab !== "observationGroupInfo"}>
                <TextInput
                  inputId="name"
                  label="Name"
                  required
                  value={values.name}
                  onChangeHandler={(value) => setValue("name", value)}
                  errorMessage={errors.name || undefined}
                />
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="parentId"
                    className="text-sm font-medium text-gray-300"
                  >
                    Parent Group (Optional)
                  </label>
                  <select
                    id="parentId"
                    value={values.parentId || ""}
                    onChange={(e) => setValue("parentId", e.target.value)}
                    className="px-3 py-2 bg-gray-800 border border-gray-600 rounded text-white focus:outline-none focus:border-blue-500"
                  >
                    <option value="">None</option>
                    {parentGroups.map((group) => (
                      <option
                        key={group.observationGroupId}
                        value={group.observationGroupId}
                      >
                        {group.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div
                id="relationships"
                hidden={activeTab !== "observationGroupRelationships"}
              >
                {speciesQuery.error && (
                  <div className={formErrorMessage} role="alert">
                    Failed to load species: {speciesQuery.error.message}
                  </div>
                )}
                <ManageObvGroupRelationships
                  relatedFamilies={relatedFamilies}
                  relatedGenera={relatedGenera}
                  relatedSpecies={relatedSpecies}
                  taxonSpecies={taxonSpecies}
                  taxonPressHandler={handlePressTaxon}
                />
              </div>
              <div className="mt-2 flex justify-end pr-4">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          )}
        </Form>
      </div>
    </div>
  );
}
