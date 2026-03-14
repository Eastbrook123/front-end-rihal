import { openDB, type IDBPDatabase } from "idb";

const DB_NAME = "rihal-db";
const DB_VERSION = 1;
const STORE_INTERESTS = "savedInterests";
const STORE_PLANNER = "planner";

export interface PlannerStoredData {
  userInputs?: unknown;
  generatedPlan?: unknown;
  costBreakdown?: unknown;
}

export interface RihalDB {
  [STORE_INTERESTS]: string[];
  [STORE_PLANNER]: PlannerStoredData;
}

let dbPromise: Promise<IDBPDatabase<RihalDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<RihalDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_INTERESTS)) {
          db.createObjectStore(STORE_INTERESTS);
        }
        if (!db.objectStoreNames.contains(STORE_PLANNER)) {
          db.createObjectStore(STORE_PLANNER);
        }
      },
    });
  }
  return dbPromise;
}

const INTERESTS_KEY = "interests";
const PLANNER_KEY = "planner";

export async function getSavedInterests(): Promise<string[]> {
  if (typeof window === "undefined") return [];
  const db = await getDB();
  const val = await db.get(STORE_INTERESTS, INTERESTS_KEY);
  return Array.isArray(val) ? val : [];
}

export async function setSavedInterests(ids: string[]): Promise<void> {
  if (typeof window === "undefined") return;
  const db = await getDB();
  await db.put(STORE_INTERESTS, ids, INTERESTS_KEY);
}

export async function getPlannerData(): Promise<PlannerStoredData | undefined> {
  if (typeof window === "undefined") return undefined;
  const db = await getDB();
  return db.get(STORE_PLANNER, PLANNER_KEY);
}

export async function setPlannerData(
  data: PlannerStoredData
): Promise<void> {
  if (typeof window === "undefined") return;
  const db = await getDB();
  await db.put(STORE_PLANNER, data, PLANNER_KEY);
}
