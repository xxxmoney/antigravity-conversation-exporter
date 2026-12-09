import { writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { decodeFromByteArray } from "./decode";
import type { ParsedItem } from "./types";

declare global {
	interface BigInt {
		toJSON: () => string;
	}
}
// BigInt serialization
BigInt.prototype.toJSON = function () {
	return this.toString();
};

console.debug = () => {}; // Disable debug logs

// TODO: path only to folder, not specific file - use username variable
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
		const data = decodeFromByteArray(result.step_payload);

		const text = getConversationText(data);
		console.log(`Conversation text: '${text}'`);

		// TODO: go through all recods and get converstaion texts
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
			values.push(
				...getStrings(item.value.filter((item) => typeof item === "object")),
			);
		}
	}

	return values;
}

function getConversationText(data: ParsedItem[]): string {
	const rootFieldNumber: number = 19;
	const conversationTextFieldNumber: number = 2;

	const rootObject = data.find(
		(item) => item.type.fieldNumber === rootFieldNumber,
	);
	if (rootObject === undefined) {
		throw new Error(
			`Root object with field number '${rootFieldNumber}' not found`,
		);
	}
	if (!Array.isArray(rootObject.value)) {
		throw new Error(`Root object value is not an array`);
	}

	const conversationText = rootObject.value.find(
		(item) =>
			typeof item === "object" &&
			item.type.fieldNumber === conversationTextFieldNumber,
	);

	if (conversationText === undefined) {
		throw new Error(
			`Conversation text with field number '${conversationTextFieldNumber}' not found`,
		);
	}
	if (typeof conversationText !== "object") {
		throw new Error(`Conversation text is not an object`);
	}
	if (typeof conversationText.value !== "string") {
		throw new Error(`Conversation text value is not a string`);
	}

	return conversationText.value as string;
}
