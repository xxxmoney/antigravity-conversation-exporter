import { writeFileSync } from "node:fs";
import path from "node:path";
import { validate as isValidUUID } from "uuid";
import { ConversationSummariesDbFile, ConversationsFolder } from "./constants";
import { getConversationStepFromByteArray } from "./conversation";
import { getConversationDbItems, getConversationSummaryDbItems } from "./db";
import type {ConversationDbItem, ConversationExport, ConversationStep} from "./types";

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
		const items: ConversationDbItem[] = getConversationDbItems(filePath);
		const steps: ConversationStep[] = items.map((item) =>
			getConversationStepFromByteArray(item.stepPayload, item.stepType),
		);

		const summary = conversationSummaryItems.find(
			(summary) => summary.conversationId === id,
		);
		const name = summary?.title ?? summary?.preview ?? "EMPTY";
		const fullName = `${name}_${id}`;

		const exportData: ConversationExport = {
			conversationId: id,
			conversationName: name,
			conversationTexts: steps.map(step => step.text),
		};
		const exportFilePath = path.join("data/", `${fullName}_conversation.json`);

		const exportJson = JSON.stringify(exportData, null, 2);
		writeFileSync(exportFilePath, exportJson);

		const rawDataFilePath = path.join("data/", `${fullName}_data.json`);
		writeFileSync(rawDataFilePath, JSON.stringify(steps, null, 2));

		return exportData;
	} catch (error) {
		console.debug(`Error processing conversation id: '${id}'`, error);

		return undefined;
	}
}
