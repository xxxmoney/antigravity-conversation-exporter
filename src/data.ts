import type {ParsedItem} from "./types";

export function getConversationText(data: ParsedItem[]): string {
    const rootFieldNumber: number = 19;
    const conversationTextFieldNumber: number = 2;

    const rootObject = data.find(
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

    return conversationText.value as string;
}

