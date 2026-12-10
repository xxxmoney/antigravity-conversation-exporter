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
	const exportValid = exportConversation(fileName);
	if (exportValid) {
		console.log(
			`Exported conversation name: '${exportValid.conversationName}' id: '${exportValid.conversationId}' file: '${fileName}'`,
		);
	} else {
		console.warn(`Failed to export conversation file: '${fileName}'`);
	}
}
