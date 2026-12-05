import assemblyJson from "@/data/assembly.json";
import geographyJson from "@/data/geography.json";
import lists2027Json from "@/data/lists-2027.json";
import metaJson from "@/data/meta.json";
import partiesJson from "@/data/parties.json";
import type {
  AssemblyDataset,
  GeographyDataset,
  Lists2027Dataset,
  PartiesDataset,
  SiteMetadata,
} from "@/types/elections";

export const siteMeta = metaJson as SiteMetadata;
export const geographyData = geographyJson as GeographyDataset;
export const partiesData = partiesJson as PartiesDataset;
export const lists2027Data = lists2027Json as Lists2027Dataset;
export const assemblyData = assemblyJson as AssemblyDataset;
