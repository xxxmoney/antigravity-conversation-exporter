import {read, readVarInt} from "./read";
import { getType } from "./type";
import { type ParsedItem, type Type, WireType } from "./types";

/**
 * Decode all bytes
 *
 * @param data Protobuf bytes
 */
export function decode(data: Uint8Array): ParsedItem[] {
	const parsedItems: ParsedItem[] = [];

	const iterator = data[Symbol.iterator]();
	let item: ParsedItem | undefined;
	while ((item = decodeItem(iterator))) {
		parsedItems.push(item);
	}

	return parsedItems;
}

/**
 * Decode a single item (can be number, string, or nested items)
 *
 * @param iterator Protobuf bytes iterator
 */
export function decodeItem(
	iterator: ArrayIterator<number>,
): ParsedItem | undefined {
	const current = iterator.next();
	if (current.done) {
		return undefined;
	}

	return read(iterator, current.value);
}
