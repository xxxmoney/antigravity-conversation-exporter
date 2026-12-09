import { DatabaseSync } from "node:sqlite";
import { decodeFromByteArray } from "./decode";
import type {ParsedItem} from "./types";
import { writeFileSync } from "node:fs"

declare global {
	interface BigInt {
		toJSON: () => string;
	}
}

//console.debug = () => {}; // Disable debug logs

// BigInt serialization
BigInt.prototype.toJSON = function () {
	return this.toString();
}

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
		// TODO: test decoding of the step payload with now implemented methods
		const data = decodeFromByteArray(result.step_payload);
		const dataJson = JSON.stringify(data, null, 2);

		writeFileSync("data/data.json", dataJson);

		const strings = getStrings(data);
		console.log(strings);
	}
} finally {
	db.close();
}

function getStrings(data: ParsedItem[]) {
	const values: string[] = [];

	for (const item of data) {
		if (typeof item.value === "string") {
			values.push(item.value);
		} else if (Array.isArray(item.value)) {
			values.push(...getStrings(item.value.filter(item => typeof item === "object")));
		}
	}

	return values;
}
