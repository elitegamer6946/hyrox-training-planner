export interface RaceStation {
  id: string;
  label: string;
  type: "run" | "station";
  shortLabel?: string;
}

export const HYROX_RACE_PATH: RaceStation[] = [
  { id: "run-1", label: "1 KM RUN", type: "run", shortLabel: "RUN" },
  { id: "skierg", label: "SKIERG", type: "station" },
  { id: "run-2", label: "1 KM RUN", type: "run", shortLabel: "RUN" },
  { id: "sled-push", label: "SLED PUSH", type: "station" },
  { id: "run-3", label: "1 KM RUN", type: "run", shortLabel: "RUN" },
  { id: "sled-pull", label: "SLED PULL", type: "station" },
  { id: "run-4", label: "1 KM RUN", type: "run", shortLabel: "RUN" },
  { id: "burpee", label: "BURPEE BROAD JUMPS", type: "station", shortLabel: "BURPEES" },
  { id: "run-5", label: "1 KM RUN", type: "run", shortLabel: "RUN" },
  { id: "row", label: "ROW", type: "station" },
  { id: "run-6", label: "1 KM RUN", type: "run", shortLabel: "RUN" },
  { id: "farmers", label: "FARMERS CARRY", type: "station", shortLabel: "FARMERS" },
  { id: "run-7", label: "1 KM RUN", type: "run", shortLabel: "RUN" },
  { id: "lunges", label: "SANDBAG LUNGES", type: "station", shortLabel: "LUNGES" },
  { id: "run-8", label: "1 KM RUN", type: "run", shortLabel: "RUN" },
  { id: "wallballs", label: "WALL BALLS", type: "station", shortLabel: "WALL" },
];

export const STATION_IDS = HYROX_RACE_PATH.filter((s) => s.type === "station").map((s) => s.id);
