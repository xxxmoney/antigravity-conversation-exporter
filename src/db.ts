import {DatabaseSync} from "node:sqlite";
import {decodeFromByteArray} from "./decode";
import {getConversationText} from "./data";

export function getConversationTexts(): string[] {
    // TODO: path only to folder, not specific file - use username variable
    const path =
        "C:/Users/xxxmo/.gemini/antigravity/conversations/f80e1de4-90c7-41d1-922a-875ca0cb0e90.db";

    const db = new DatabaseSync(path, { readOnly: true });

    try {
        // TODO: select all from step_type 14 and 15
        const query = db.prepare(
            "select idx, step_payload from steps where step_type = 14 limit 1",
        );

        const result = query.get();
        if (result?.step_payload instanceof Uint8Array) {
            const data = decodeFromByteArray(result.step_payload);

            const text = getConversationText(data);
            console.debug(`Conversation text: '${text}'`);

            return [text];

            // TODO: go through all records and get conversation texts
            // TODO: sidenote - for step_type 15 its possible different .proto - so different indexes for conversation text - KEEP IN MIND
        }
    } finally {
        db.close();
    }

    return [];
}



