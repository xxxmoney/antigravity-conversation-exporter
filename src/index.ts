import { getConversationTextFromByteArray } from "./data";
import { getDbItems } from "./db";
import type { DbItem } from "./types";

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

const dbPath =
	`C:/Users/${process.env.USERNAME}/.gemini/antigravity/conversations/f80e1de4-90c7-41d1-922a-875ca0cb0e90.db`;
const items: DbItem[] = getDbItems(dbPath);
const conversationsTexts: string[] = items.map((item) =>
	getConversationTextFromByteArray(item.stepPayload, item.stepType),
);

console.log(conversationsTexts);
