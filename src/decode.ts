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

	// TODO: implement processing of wire types
	switch (type.wireType) {
		case WireType.VarInt: {
			const value = readVarInt(iterator, iterator.next().value!);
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
	const wireType: WireType = value & 0x07; // Get 3 bits from right

	return {
		fieldNumber: value >>> 3, // Get remaining bits from left - everything except 3 bits from right
		wireType: wireType, // Get 3 bits from right
		length: wireType === WireType.LengthDelimited ? readVarInt(iterator, iterator.next().value!) : undefined,
	};
}
