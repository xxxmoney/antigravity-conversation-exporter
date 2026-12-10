import {DatabaseSync} from "node:sqlite";
import {type DbItem, StepType} from "./types";

/**
 * Parse items from Antigravity conversation .db file
 *
 * @param dbPath Path to the .db file
 * @returns Array of DbItem
 * @throws Error if the database cannot be opened or if no records are found
 */
export function getDbItems(dbPath: string): DbItem[] {
    const db = new DatabaseSync(dbPath, { readOnly: true });

    try {
        const query = db.prepare(
            "select idx as id, step_payload as stepPayload, step_type as stepType from steps where step_type = ? or step_type = ? order by idx asc",
        );

        const rows = query.all(StepType.User, StepType.LLM);
        if (rows === undefined) {
            throw new Error("No records found in the database");
        }
        console.debug(`Got '${rows.length}' rows from db`);

        const items: DbItem[] = [];

        for (const row of rows) {
            if (row.id === undefined || row.stepPayload === undefined || row.stepType === undefined) {
                console.warn(`Skipping row with missing fields: '${JSON.stringify(row)}'`);
                continue;
            }

            items.push({
                id: Number(row.id),
                stepPayload: row.stepPayload as Uint8Array,
                stepType: Number(row.stepType)
            });
        }

        return items;

    } finally {
        db.close();
    }
}



