import { readFile } from "node:fs/promises";
import { DatabaseSync } from "node:sqlite";
import { decode } from "./decode";

const path =
	"C:/Users/xxxmo/.gemini/antigravity/conversations/f80e1de4-90c7-41d1-922a-875ca0cb0e90.db";

const db = new DatabaseSync(path, { readOnly: true });

try {
	const query = db.prepare(
		"select idx, step_payload from steps where step_type = 14 limit 1",
	);

    // TODO: schema

	const result = query.get();

    if (result?.step_payload instanceof Uint8Array) {
		const data = decode(result.step_payload);
		console.log(data);
    }
} finally {
	db.close();
}
