import { DatabaseSync } from "node:sqlite";
import {
	type ConversationDbItem,
	type ConversationSummaryDbItem,
	StepType,
} from "./types";

/**
 * Parse items from Antigravity conversation .db file
 *
 * @param dbPath Path to the .db file
 * @returns Array of DbItem
 * @throws Error if the database cannot be opened or if no records are found
 */
export function getConversationDbItems(dbPath: string): ConversationDbItem[] {
	const db = new DatabaseSync(dbPath, { readOnly: true });

	try {
		const query = db.prepare(
			"select idx as id, step_payload as stepPayload, step_type as stepType from steps where stepType = ? or stepType = ? order by idx asc",
		);

		const rows = query.all(StepType.User, StepType.LLM);
		if (rows === undefined || rows.length === 0) {
			throw new Error("No records found in the database");
		}
		console.debug(`Got '${rows.length}' rows from db`);

		const items: ConversationDbItem[] = [];

		for (const row of rows) {
			if (
				row.id === undefined ||
				row.stepPayload === undefined ||
				row.stepType === undefined
			) {
				console.warn(
					`Skipping row with missing fields: '${JSON.stringify(row)}'`,
				);
				continue;
			}

			items.push({
				id: Number(row.id),
				stepPayload: row.stepPayload as Uint8Array,
				stepType: Number(row.stepType),
			});
		}

		return items;
	} finally {
		db.close();
	}
}

export function getConversationSummaryDbItems(
	dbPath: string,
): ConversationSummaryDbItem[] {
	const db = new DatabaseSync(dbPath, { readOnly: true });

	try {
		const query = db.prepare(
			"select conversation_id as conversationId, title, preview, killed from conversation_summaries where killed = 0",
		);

		const rows = query.all();
		if (rows === undefined || rows.length === 0) {
			throw new Error("No records found in the database");
		}
		console.debug(`Got '${rows.length}' rows from db`);

		const items: ConversationSummaryDbItem[] = [];

		for (const row of rows) {
			if (
				row.conversationId === undefined ||
				row.title === undefined ||
				row.preview === undefined ||
				row.killed === undefined
			) {
				console.warn(
					`Skipping row with missing fields: '${JSON.stringify(row)}'`,
				);
				continue;
			}

			items.push({
				conversationId: String(row.conversationId),
				title: String(row.title),
				preview: String(row.preview),
				killed: Boolean(row.killed),
			});
		}

		return items;
	} finally {
		db.close();
	}
}
