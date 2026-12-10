import { decode } from "./decode";
import { ByteError, isError } from "./error";
import { IndexedArrayIterator } from "./iterator";
import { getType } from "./type";
import { type Byte, type ParsedItem, WireType } from "./types";

const textDecoder = new TextDecoder("utf-8", { fatal: true });

export function read(
	iterator: IndexedArrayIterator<Byte>,
	byte: Byte,
): ParsedItem[] {
	const type = getType(iterator, byte);

	if (type.length !== undefined && type.length === 0) {
		return [{ type, value: "" }];
	}

	const firstByteValue = iterator.next().value;
	if (firstByteValue === undefined) {
		throw new ByteError(
			`Unexpected end of data for type: '${JSON.stringify(type)}'`,
			iterator.index,
			byte,
			type.length,
		);
	}

	switch (type.wireType) {
		case WireType.VarInt: {
			const value = readVarInt(iterator, firstByteValue);
			return [{ type, value }];
		}
		case WireType.LengthDelimited: {
			const value = readLengthDelimited(iterator, firstByteValue, type.length!); // Length is already checked in getType

			if (typeof value === "string" || Array.isArray(value)) {
				return [{ type, value }];
			}

			return value;
		}
		case WireType.Bit32: {
			const value = readBit32(iterator, firstByteValue);
			return [{ type, value }];
		}
		case WireType.Bit64: {
			const value = readBit64(iterator, firstByteValue);
			return [{ type, value }];
		}
		default: {
			throw new ByteError(
				`Unknown wire type: '${type.wireType}'`,
				iterator.index,
				byte,
				type.length,
			);
		}
	}
}

/**
 * Read current byte (bytes) as varint number
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 */
export function readVarInt(
	iterator: IndexedArrayIterator<Byte>,
	byte: Byte,
): number {
	const base = 128; // Base 128 - each byte is base of 128 (1, 128, 16384, 2097152, ...)

	let result: number = 0;

	let factor: number = 1;
	let current: number | undefined = byte;
	do {
		// In each iteration, we determine how much to increment result
		// We get increment from current byte - if there is next byte, it means we need to reduce first bit (flag saying there is next byte) - so we reduce 128 from current byte
		// We then use factor - as each byte is base of 128, factor is multiplied by 128 each iteration
		// Base 128 means each byte's increment is at some stage of the factor
		// - Let's compare to typical numbers - base 10 - each digit is at some stage of the factor (1, 10, 100, 1000, ...)
		// - This is same, but for bytes and base of 128 (1, 128, 16384, 2097152, ...)

		const hasNext = current >= base; // If first bit on left is 1 (meaning 128 (or more) - 128 in binary is 10000000)
		const increment = hasNext ? current - base : current; // If it has next, we reduce the first bit - ie the 128
		result += increment * factor; // Use factor to get current increment

		if (!hasNext) {
			break;
		}

		current = iterator.next().value;
		factor *= base; // Each next step has to be multiplied by 128 (as we are progressively getting bigger)
	} while (current !== undefined);

	return result;
}

/**
 * Read current byte (bytes) as 32bit number
 *
 * Take 4 bytes and read them as 32bit unsigned number
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 */
export function readBit32(
	iterator: IndexedArrayIterator<Byte>,
	byte: Byte,
): number {
	// We have defined 4 bytes for the number
	// So we use similar logic as in readVarInt
	// - Except there is no need for bit to determine if there is next - as there are strictly 4
	// - The base is 256 instead of 128
	// So we just iterate the 4 bytes, calculate the increment for each by factor
	// Factor is increasing by the base at the end of each iteration (as in the readVarInt)

	const base = 256; // Base 256 - each byte is base of 256 (1, 256, 65536, 16777216)
	const byteCount = 4;

	const bytes = [byte];
	for (let i = 0; i < byteCount - 1; i++) {
		const nextByte = iterator.next().value;
		if (nextByte === undefined) {
			throw new ByteError(
				`Unexpected end of data while reading 32-bit number`,
				iterator.index,
				byte,
			);
		}

		bytes.push(nextByte);
	}

	let result: number = 0;

	let factor: number = 1;
	for (const current of bytes) {
		result += current * factor;

		factor *= base;
	}

	return result;
}

/**
 * Read current byte (bytes) as 64bit number
 *
 * Take 8 bytes and read them as 64bit unsigned number
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 */
export function readBit64(
	iterator: IndexedArrayIterator<Byte>,
	byte: Byte,
): bigint {
	// Works basically the same as readBit32 - except we take 8 bytes and use bigint chad

	const base = 256n; // Base 256 - each byte is base of 256 (1, 256, 65536, 16777216)
	const byteCount = 8;

	const bytes = [BigInt(byte)];
	for (let i = 0; i < byteCount - 1; i++) {
		const nextByte = iterator.next().value;
		if (nextByte === undefined) {
			throw new ByteError(
				`Unexpected end of data while reading 64-bit number`,
				iterator.index,
				byte,
			);
		}

		bytes.push(BigInt(nextByte));
	}

	let result: bigint = 0n;

	let factor: bigint = 1n;
	for (const current of bytes) {
		result += current * factor;

		factor *= base;
	}

	return result;
}

/**
 * Read length delimited value (string, nested item(s) ot bytes)
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 * @param length Count of bytes to read to get whole value
 */
export function readLengthDelimited(
	iterator: IndexedArrayIterator<Byte>,
	byte: Byte,
	length: number,
): string | ParsedItem[] | Byte[] {
	const bytes: Byte[] = [byte];
	for (let i = 0; i < length - 1; i++) {
		const nextByte = iterator.next().value;
		if (nextByte === undefined) {
			throw new ByteError(
				`Unexpected end of data while reading length-delimited value from`,
				iterator.index,
				byte,
				length,
			);
		}

		bytes.push(nextByte);
	}

	try {
		return decode(
			new IndexedArrayIterator(bytes.values(), iterator.index - length), // (index - length) to get start index
		); // Try decoding nested items (nested protobuf(s))
	} catch (error) {
		const outerError = new ByteError(
			`Failed to parse nested items in length-delimited value from`,
			iterator.index,
			byte,
			length,
		);
		console.debug(
			`${outerError.toString()}: ${isError(error) ? error.toString() : error}`,
		);
	}

	try {
		return textDecoder.decode(new Uint8Array(bytes)); // Try decoding as string
	} catch (error) {
		const outerError = new ByteError(
			`Failed to decode length-delimited value as string`,
			iterator.index,
			byte,
			length,
		);
		console.debug(
			`${outerError.toString()}: ${isError(error) ? error.toString() : error}`,
		);

		return bytes; // If all fails returns just the bytes
	}
}
