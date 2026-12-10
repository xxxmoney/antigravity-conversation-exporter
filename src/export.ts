
import { validate as isValidUUID } from "uuid";
import path from "node:path";
import {ConversationsFolder, ConversationSummariesDbFile} from "./constants";
import { writeFileSync} from "node:fs";
import {getConversationDbItems, getConversationSummaryDbItems} from "./db";
import type {ConversationDbItem, ConversationExport} from "./types";
import {getConversationTextFromByteArray} from "./conversation";

const conversationSummaryItems = getConversationSummaryDbItems(
    ConversationSummariesDbFile
);

export function exportConversation(fileName: string) : ConversationExport | undefined {
    const id = path.parse(fileName).name; // File name should be id of conversation
    if (!isValidUUID(id)) {
        console.debug(`Skipping not uuid id '${id}'`);
        return undefined;
    }

    const filePath = path.join(ConversationsFolder, fileName);

    try {
        const items: ConversationDbItem[] =
            getConversationDbItems(filePath);
        const texts: string[] = items.map((item) =>
            getConversationTextFromByteArray(item.stepPayload, item.stepType),
        );

        const summary = conversationSummaryItems.find(
            (summary) => summary.conversationId === id,
        );
        const name =
            summary?.title ?? summary?.preview ?? "EMPTY";

        const exportData: ConversationExport = {
            conversationId: id,
            conversationName: name,
            conversationTexts: texts,
        };
        const exportFilePath = path.join("data/", `${name}.json`);
        const exportJson = JSON.stringify(exportData, null, 2);
        writeFileSync(exportFilePath, exportJson);

        return exportData;
    } catch (error) {
        console.debug(
            `Error processing conversation id: '${id}'`,
            error,
        );

        return undefined
    }
}
