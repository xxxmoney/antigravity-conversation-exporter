import { IndexedArrayIterator } from "./iterator";
import { read } from "./read";
import type { Byte, ParsedItem } from "./types";

/**
 * Decode all bytes
 *
 * @param byteArray Protobuf byte array
 */
export function decodeFromByteArray(byteArray: Uint8Array): ParsedItem[] {
	const iterator = byteArray[Symbol.iterator]();

	return decode(new IndexedArrayIterator(iterator));
}

/**
 * Decode all bytes
 *
 * @param iterator Protobuf bytes iterator
 */
export function decode(iterator: IndexedArrayIterator<Byte>): ParsedItem[] {
	const parsedItems: ParsedItem[] = [];

	let items: ParsedItem[] | undefined;
	while ((items = decodeItem(iterator)) !== undefined) {
		parsedItems.push(...items);
	}

	return parsedItems;
}

/**
 * Decode a single item (can be number, string, or nested items)
 *
 * @param iterator Protobuf bytes iterator
 */
export function decodeItem(
	iterator: IndexedArrayIterator<Byte>,
): ParsedItem[] | undefined {
	const current = iterator.next();
	if (current.done) {
		return undefined;
	}

	return read(iterator, current.value);
}
