import { writeFileSync } from "node:fs";
import path from "node:path";
import { validate as isValidUUID } from "uuid";
import { ConversationSummariesDbFile, ConversationsFolder } from "./constants";
import { getConversationTextFromParsedItems } from "./conversation";
import { getConversationDbItems, getConversationSummaryDbItems } from "./db";
import type {ConversationDbItem, ConversationExport, ParsedItem} from "./types";
import {decodeFromByteArray} from "./decode";

const conversationSummaryItems = getConversationSummaryDbItems(
	ConversationSummariesDbFile,
);

export function exportConversation(
	fileName: string,
): ConversationExport | undefined {
	const id = path.parse(fileName).name; // File name should be id of conversation
	if (!isValidUUID(id)) {
		console.debug(`Skipping not uuid id '${id}'`);
		return undefined;
	}

	const filePath = path.join(ConversationsFolder, fileName);

	try {
		const summary = conversationSummaryItems.find(
			(summary) => summary.conversationId === id,
		);
		const name = summary?.title ?? summary?.preview;

		if (!name) {
			throw new Error('Conversation name not found');
		}

		const fullName = `${name}_${id}`;

		const items = getConversationDbItems(filePath)
			.map(item => ({ id: item.id, stepType: item.stepType, parsedItems: decodeFromByteArray(item.stepPayload) }));

		const rawDataFilePath = path.join("data/", `${fullName}_data.json`);
		writeFileSync(rawDataFilePath, JSON.stringify(items, null, 2));

		const texts: string[] = items.map(item =>
			getConversationTextFromParsedItems(item.parsedItems, item.stepType),
		);
		const exportData: ConversationExport = {
			conversationId: id,
			conversationName: name,
			conversationTexts: texts,
		};

		const exportFilePath = path.join("data/", `${fullName}_conversation.json`);
		const exportJson = JSON.stringify(exportData, null, 2);
		writeFileSync(exportFilePath, exportJson);

		return exportData;
	} catch (error) {
		console.debug(`Error processing conversation id: '${id}'`, error);

		return undefined;
	}
}
