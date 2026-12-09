import { ByteError } from "./error";
import type { IndexedArrayIterator } from "./iterator";
import { readVarInt } from "./read";
import { type Type, WireType } from "./types";

/**
 * Get type of current item to decode
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 */
export function getType(
	iterator: IndexedArrayIterator<number>,
	byte: number,
): Type {
	const value = readVarInt(iterator, byte); // Can be VarInt itself
	const wireType: WireType = value & 0b111; // Get 3 bits from right - other will be set to 0 (anything other than right 3 bits will be [bit] & 0 - which is 0

	let length: number | undefined;
	if (wireType === WireType.LengthDelimited) {
		length = iterator.next().value;
		length = length !== undefined ? readVarInt(iterator, length) : undefined;
	}
	if (wireType === WireType.LengthDelimited && length === undefined) {
		throw new ByteError(
			`Failed to read length of length-delimited`,
			iterator.index,
			byte,
		);
	}

	return {
		fieldNumber: value >>> 3, // Get remaining bits from left - everything except 3 bits from right
		wireType: wireType,
		length: length,
	};
}
