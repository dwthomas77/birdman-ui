import { schemaId, schemaRef } from "./ids.js";
const requiredFields = [
  "name"
] as const;

const baseObservationGroupProperties = {
  name: {
    type: "string",
  },
  parentId: {
    type: "string",
  },
} as const;

const ObservationGroupSchema = {
  $id: schemaId("observationGroup"),
  title: "Bird Observation Group",
  description: "An abstract representation of a group of related birds",
  type: "object",
  properties: {
    observationGroupId: {
      type: "string",
    },
    ...baseObservationGroupProperties,
  },
  required: [...requiredFields, "observationGroupId"],
} as const;

const ObservationGroupRequestSchema = {
  $id: schemaId("observationGroup/request"),
  title: "Bird Observation Group",
  description: "An abstract representation of a group of related birds",
  type: "object",
  properties: {
    ...baseObservationGroupProperties,
  },
  required: [...requiredFields],
} as const;

const ObservationGroupSummarySchema = {
  $id: schemaId("observationGroup/summary"),
  title: "Bird Observation Group",
  description: "An abstract representation of a group of related birds",
  type: "object",
  properties: {
    observationGroupId: {
      type: "string",
    },
    ...baseObservationGroupProperties,
    families: {
      type: "array",
      items: {
        $ref: schemaRef("observationGroup/family/response"),
      },
    },
    genera: {
      type: "array",
      items: {
        $ref: schemaRef("observationGroup/genus/response"),
      },
    },
    species: {
      type: "array",
      items: {
        $ref: schemaRef("observationGroup/species"),
      },
    },
  },
  required: [...requiredFields, "observationGroupId", "families", "genera", "species"],
} as const;

export { ObservationGroupSchema, ObservationGroupRequestSchema, ObservationGroupSummarySchema };