import { readdirSync } from "node:fs";
import { ConversationsFolder } from "./constants";
import { exportConversation } from "./export";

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

console.log("Listing conversation files...");

const dbFileNames = readdirSync(ConversationsFolder).filter((file) =>
	file.endsWith(".db"),
);
console.log(
	`Found '${dbFileNames.length}' conversation files in '${ConversationsFolder}'`,
);

for (const fileName of dbFileNames) {
	console.log(`Processing conversation file: '${fileName}'...`);

	try {
		const exportedConversation = exportConversation(fileName);

		if (exportedConversation) {
			console.log(`Exported conversation file: '${fileName}'`);
		} else {
			console.log(`No conversation data exported for file: '${fileName}'`);
		}
	} catch (error) {
		console.error(`Failed to export conversation file: '${fileName}'`, error);
	}
}
