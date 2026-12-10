import {type ParsedItem, StepType} from "./types";
import {decodeFromByteArray} from "./decode";

/**
 * Get conversation text from a byte array based on the step type
 *
 * @param byteArray Byte array (step payload) from conversation database .db file
 * @param stepType Step type - whether User or LLM
 * @returns The conversation text
 */
export function getConversationTextFromByteArray(byteArray: Uint8Array, stepType: StepType): string {
    const data: ParsedItem[] = decodeFromByteArray(byteArray);

    switch (stepType) {
        case StepType.User:
            return getConversationText(data, 19, 2);
        case StepType.LLM:
            return getConversationText(data, 20, 1);
        default:
            throw new Error(`Unsupported step type: '${stepType}'`);
    }
}

export function getConversationText(data: ParsedItem[], rootFieldNumber: number, conversationTextFieldNumber: number): string {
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
            item.type.fieldNumber === conversationTextFieldNumber,
    );

    if (conversationText === undefined) {
        throw new Error(
            `Conversation text with field number '${conversationTextFieldNumber}' not found`,
        );
    }
    if (typeof conversationText !== "object") {
        throw new Error(`Conversation text is not an object`);
    }
    if (typeof conversationText.value !== "string") {
        throw new Error(`Conversation text value is not a string`);
    }

    return conversationText.value;
}

