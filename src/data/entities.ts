import { COMPANIES_AND_UNIVERSITIES } from './companiesAndUniversities';
import { EXPANDED_COMPANIES_AND_UNIS } from './expandedCompaniesAndUnis';
import { SPORTS_TEAMS } from './sportsTeams';
import { GLOBAL_ENTITIES } from './globalEntities';
import { GLOBAL_SPORTS_AND_COMPANIES } from './globalSportsAndCompanies';
import type { MapEntity } from '../types/map';

export const ALL_ENTITIES: MapEntity[] = [
  ...COMPANIES_AND_UNIVERSITIES,
  ...EXPANDED_COMPANIES_AND_UNIS,
  ...SPORTS_TEAMS,
  ...GLOBAL_ENTITIES,
  ...GLOBAL_SPORTS_AND_COMPANIES,
];

export const ENTITY_BY_ID: Record<string, MapEntity> = Object.fromEntries(
  ALL_ENTITIES.map((e) => [e.id, e])
);
