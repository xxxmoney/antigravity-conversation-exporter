import {getConversationTexts} from "./db";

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

const texts = getConversationTexts();
console.log(texts);
