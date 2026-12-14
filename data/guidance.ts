// Guidance records are stored as JSON so they can be edited from the admin panel.
import data from "./content/guidance.json";

export interface PhdScholar {
  name: string;
  topic: string;
  status: "completed" | "ongoing";
  year: string;
  institution: string;
}

export interface MtechStudent {
  name: string;
  topic: string;
  year: string;
  institution: string;
}

export const guidance: {
  readonly phd: readonly PhdScholar[];
  readonly mtech: readonly MtechStudent[];
} = data as typeof data & { phd: PhdScholar[] };
