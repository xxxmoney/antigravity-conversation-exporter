import {type ParsedItem, type Type, WireType} from "./types";
import {readVarInt} from "./read";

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

	const type = getType(iterator, current.value);

	const firstByteValue = iterator.next().value;
	if (firstByteValue === undefined) {
		throw new Error(`Unexpected end of data for type: '${JSON.stringify(type)}'`);
	}

	// TODO: implement processing of wire types
	switch (type.wireType) {
		case WireType.VarInt: {
			const value = readVarInt(iterator, firstByteValue);
			return { type, value };
		}
		case WireType.LengthDelimited: {
			throw new Error("Length-delimited decoding not implemented");
		}
		case WireType.Bit32: {
			throw new Error("32-bit number decoding not implemented");
		}
		case WireType.Bit64: {
			throw new Error("64-bit number decoding not implemented");
		}
		default: {
			throw new Error(`Unknown wire type: '${type.wireType}'`);
		}
	}
}

/**
 * Get type of current item to decode
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 */
export function getType(iterator: ArrayIterator<number>, byte: number): Type {
	const value = readVarInt(iterator, byte); // Can be VarInt itself
	const wireType: WireType = value & 0b111; // Get 3 bits from right - other will be set to 0 (anything other than right 3 bits will be [bit] & 0 - which is 0

	let length: number | undefined = undefined;
	if (wireType === WireType.LengthDelimited) {
		length = iterator.next().value;
		length = length !== undefined ? readVarInt(iterator, length) : undefined;
	}
	if (wireType === WireType.LengthDelimited && length === undefined) {
		throw new Error(`Unexpected end of data while reading length-delimited field: '${value}'`);
	}

	return {
		fieldNumber: value >>> 3, // Get remaining bits from left - everything except 3 bits from right
		wireType: wireType, // Get 3 bits from right
		length: length,
	};
}
