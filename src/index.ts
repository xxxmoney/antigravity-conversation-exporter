import { readdirSync } from "node:fs";
import path from "node:path";
import { validate as isValidUUID } from "uuid";
import { ConversationSummariesDbFile, ConversationsFolder } from "./constants";
import { getConversationTextFromByteArray } from "./data";
import { getConversationDbItems, getConversationSummaryDbItems } from "./db";
import type { ConversationDbItem } from "./types";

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

const dbPath = `C:/Users/${process.env.USERNAME}/.gemini/antigravity/conversations/f80e1de4-90c7-41d1-922a-875ca0cb0e90.db`;
const conversationSummaryItems = getConversationSummaryDbItems(
	ConversationSummariesDbFile,
);
console.log(conversationSummaryItems);

const dbFileNames = readdirSync(ConversationsFolder).filter((file) =>
	file.endsWith(".db"),
);
for (const fileName of dbFileNames) {
	const conversationId = path.parse(fileName).name; // File name should be id of conversation
	if (!isValidUUID(conversationId)) {
		console.debug(`Skipping not uuid id '${conversationId}'`);
		continue;
	}

	const filePath = path.join(ConversationsFolder, fileName);

	try {
		const conversationItems: ConversationDbItem[] =
			getConversationDbItems(filePath);
		const texts: string[] = conversationItems.map((item) =>
			getConversationTextFromByteArray(item.stepPayload, item.stepType),
		);

		const conversationSummary = conversationSummaryItems.find(
			(summary) => summary.conversationId === conversationId,
		);
		const conversationName =
			conversationSummary?.title ?? conversationSummary?.preview ?? "EMPTY";

		console.log(
			`Conversation Id: '${conversationId}', Name: '${conversationName}'`,
		);
		console.log(texts.join("\n"));
		console.log("--------------------------------------------------");
	} catch (error) {
		console.error(
			`Error processing conversation id: '${conversationId}'`,
			error,
		);
	}
}
