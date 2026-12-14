// Publications are stored as JSON so they can be edited from the admin panel.
import data from "./content/publications.json";

export interface Publication {
  title: string;
  journal: string;
  year: string;
  doi?: string;
  type?: string;
  contributors?: string;
}

export const publications: readonly Publication[] = data;
