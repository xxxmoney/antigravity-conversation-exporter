import { type ParsedItem, StepType } from "./types";

/**
 * Get conversation text from a data based on the step type
 *
 * @param parsedItems parsed byte array (step payload) from conversation database .db file
 * @param stepType Step type - whether User or LLM
 * @returns The conversation step
 */
export function getConversationTextFromParsedItems(
	parsedItems: ParsedItem[],
	stepType: StepType,
): string | undefined {
	switch (stepType) {
		case StepType.User:
			return getConversationText(parsedItems, 19, 2);
		case StepType.LLM:
			return getConversationText(parsedItems, 20, 1);
		default:
			throw new Error(`Unsupported step type: '${stepType}'`);
	}
}

function getConversationText(
	data: ParsedItem[],
	rootFieldNumber: number,
	conversationTextFieldNumber: number,
): string | undefined {
	const rootObject: ParsedItem | undefined = data.find(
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
			conversationTextFieldNumber === item.type.fieldNumber,
	);

	if (conversationText === undefined) {
		console.debug(
			`Conversation text with field numbers '${conversationTextFieldNumber}' not found`,
		);
		return undefined;
	}
	if (typeof conversationText !== "object") {
		throw new Error(`Conversation text is not an object`);
	}
	if (typeof conversationText.value !== "string") {
		throw new Error(`Conversation text value is not a string`);
	}

	return conversationText.value;
}
