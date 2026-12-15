import type { FromSchema } from "json-schema-to-ts";
import type { WeekDay, DayId, Month, MonthId, CalendarDate } from "./date.types";

import { UserRequestSchema, UserSchema } from "./schemas/user.schema";
import { JournalSchema, JournalRequestSchema, JournalSummarySchema } from "./schemas/journal.schema";
import { ObservationSchema, ObservationRequestSchema } from "./schemas/observation.schema";
import { LocationSchema } from "./schemas/location.schema";
import { BirdSchema } from "./schemas/bird.schema";
import { HabitatSchema, HabitatRequestSchema } from "./schemas/habitat.schema";
import { SpeciesRequestSchema, SpeciesReadSchema, SpeciesSummarySchema } from "./schemas/species.schema";
import { ObservationGroupSchema, ObservationGroupRequestSchema, ObservationGroupSummarySchema } from "./schemas/observationGroup.schema";
import { ObservationGroupFamilySchema, ObservationGroupFamilyRequestSchema, ObservationGroupFamilyResponseSchema } from "./schemas/observationGroupFamily.schema";
import { ObservationGroupGenusSchema, ObservationGroupGenusRequestSchema, ObservationGroupGenusResponseSchema } from "./schemas/observationGroupGenus.schema";
import { ObservationGroupSpeciesSchema, ObservationGroupSpeciesRequestSchema } from "./schemas/observationGroupSpecies.schema";

export { SpeciesRequestSchema, SpeciesReadSchema } from "./schemas/species.schema";
export { UserRequestSchema, UserSchema } from "./schemas/user.schema";
export { HabitatSchema, HabitatRequestSchema } from "./schemas/habitat.schema";
export { LocationSchema } from "./schemas/location.schema";
export { BirdSchema } from "./schemas/bird.schema";
export { JournalSchema, JournalRequestSchema, JournalSummarySchema } from "./schemas/journal.schema";
export { ObservationSchema, ObservationRequestSchema } from "./schemas/observation.schema";
export type { FromSchema } from "json-schema-to-ts";
export type { WeekDay, DayId, Month, MonthId, CalendarDate };
export type Journal = FromSchema<typeof JournalSchema>;
export type JournalRequest = FromSchema<typeof JournalRequestSchema>;
export type JournalSummary = FromSchema<typeof JournalSummarySchema>;
export type Observation = FromSchema<typeof ObservationSchema, { references: [typeof BirdSchema, typeof LocationSchema] }>;
export type ObservationRequest = FromSchema<typeof ObservationRequestSchema, { references: [typeof BirdSchema, typeof LocationSchema] }>;
export type Habitat = FromSchema<typeof HabitatSchema>;
export type HabitatRequest = FromSchema<typeof HabitatRequestSchema>;
export type Species = FromSchema<typeof SpeciesReadSchema, { references: [typeof HabitatSchema] }>;
export type SpeciesCreate = FromSchema<typeof SpeciesRequestSchema>;
export type SpeciesSummary = FromSchema<typeof SpeciesSummarySchema>;
export type User = FromSchema<typeof UserSchema>;
export type UserRequest = FromSchema<typeof UserRequestSchema>;
export type Location = FromSchema<typeof LocationSchema>;
export type Bird = FromSchema<typeof BirdSchema>;
export type ObservationGroup = FromSchema<typeof ObservationGroupSchema>;
export type ObservationGroupRequest = FromSchema<typeof ObservationGroupRequestSchema>;
export type ObservationGroupFamily = FromSchema<typeof ObservationGroupFamilySchema>;
export type ObservationGroupFamilyRequest = FromSchema<typeof ObservationGroupFamilyRequestSchema>;
export type ObservationGroupGenus = FromSchema<typeof ObservationGroupGenusSchema>;
export type ObservationGroupGenusRequest = FromSchema<typeof ObservationGroupGenusRequestSchema>;
export type ObservationGroupSpecies = FromSchema<typeof ObservationGroupSpeciesSchema>;
export type ObservationGroupSpeciesRequest = FromSchema<typeof ObservationGroupSpeciesRequestSchema>;
// Removed duplicate exports for ObservationGroupFamily, ObservationGroupGenus, and ObservationGroupSpecies
export type ObservationGroupSummary = FromSchema<
  typeof ObservationGroupSummarySchema,
  { references: [typeof ObservationGroupFamilyResponseSchema, typeof ObservationGroupGenusResponseSchema, typeof ObservationGroupSpeciesSchema] }
>;
export type ObservationGroupFamilyResponse = FromSchema<typeof ObservationGroupFamilyResponseSchema>;
export type ObservationGroupGenusResponse = FromSchema<typeof ObservationGroupGenusResponseSchema>;

export interface ProblemDetailsResponse {
  type: string;
  title: string;
  status: number;
  detail: string;
  errors: Record<string, string>;
}
export class ApiError extends Error {
  public readonly problem: ProblemDetailsResponse;

  constructor(problem: ProblemDetailsResponse) {
    super(problem.detail);
    this.name = "ApiError";
    this.problem = problem;
    Object.setPrototypeOf(this, ApiError.prototype);
  }

  get status(): number {
    return this.problem.status;
  }

  get title(): string {
    return this.problem.title;
  }

  get type(): string {
    return this.problem.type;
  }

  get detail(): string {
    return this.problem.detail;
  }

  get errors(): Record<string, string> {
    return this.problem.errors;
  }
}

export interface Taxon {
  taxonId: string;
  name: string;
}

export interface TaxonFamily extends Taxon {
  rank: "family";
}
export interface TaxonGenus extends Taxon {
  rank: "genus";
  familyId: string;
}
export interface TaxonSpecies extends Taxon {
  rank: "species";
  scientificName: string;
  genusId: string;
  familyId: string;
}
export interface TaxonData {
  families: TaxonFamily[];
  genera: TaxonGenus[];
}


