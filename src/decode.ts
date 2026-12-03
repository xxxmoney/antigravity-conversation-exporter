import type {ParsedItem, Type} from "./types";

export function decode(data: Uint8Array): ParsedItem[] {
    const parsedItems: ParsedItem[] = [];

    const iterator = data[Symbol.iterator]();
    let item: ParsedItem | undefined;
    while (item = decodeItem(iterator)) {
        parsedItems.push(item);
    }

    return parsedItems;
}

export function decodeItem(iterator: ArrayIterator<number>): ParsedItem | undefined {
    const current = iterator.next();
    if (current.done) {
        return undefined;
    }

    // TODO: process current item
    const type = getType(iterator, current.value);
}

export function getType(iterator: ArrayIterator<number>, byte: number): Type {
    return {
        fieldNumber: byte >> 3, // Get 5 bits from left
        wireType: byte & 0x07, // Get 3 bits from right
    }
}
