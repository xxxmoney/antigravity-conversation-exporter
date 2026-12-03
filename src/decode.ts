import type {ParsedItem, Type} from "./types";

/**
 * Decode all bytes
 *
 * @param data Protobuf bytes
 */
export function decode(data: Uint8Array): ParsedItem[] {
    const parsedItems: ParsedItem[] = [];

    const iterator = data[Symbol.iterator]();
    let item: ParsedItem | undefined;
    while (item = decodeItem(iterator)) {
        parsedItems.push(item);
    }

    return parsedItems;
}

/**
 * Decode a single item (can be number, string, or nested items)
 *
 * @param iterator Protobuf bytes iterator
 */
export function decodeItem(iterator: ArrayIterator<number>): ParsedItem | undefined {
    const current = iterator.next();
    if (current.done) {
        return undefined;
    }

    // TODO: process current item
    const type = getType(iterator, current.value);
}

/**
 * Get type of current item to decode
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 */
export function getType(iterator: ArrayIterator<number>, byte: number): Type {
    return {
        fieldNumber: byte >> 3, // Get 5 bits from left
        wireType: byte & 0x07, // Get 3 bits from right
        length: undefined, // TODO: read for length-delimited type
    }
}

/**
 * Read current byte (bytes) as varint number
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 */
export function readVarInt(iterator: ArrayIterator<number>, byte: number): number {
    // TODO
}
