import {DatabaseSync} from "node:sqlite";
import type {DbItem} from "./types";

export function getDbItems(): DbItem[] {
    // TODO: path only to folder, not specific file - use username variable
    const path =
        "C:/Users/xxxmo/.gemini/antigravity/conversations/f80e1de4-90c7-41d1-922a-875ca0cb0e90.db";

    const db = new DatabaseSync(path, { readOnly: true });

    try {
        const query = db.prepare(
            "select idx as id, step_payload as stepPayload, step_type as stepType from steps where step_type = 14 or step_type = 15 order by idx asc",
        );

        const rows = query.all();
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



