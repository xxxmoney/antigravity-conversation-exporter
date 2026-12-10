import {getDbItems} from "./db";
import {getConversationTextFromByteArray} from "./data";
import type {DbItem} from "./types";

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

const items: DbItem[] = getDbItems();
const conversationsTexts: string[] = items
	.map(item => getConversationTextFromByteArray(item.stepPayload, item.stepType));

console.log(conversationsTexts);
