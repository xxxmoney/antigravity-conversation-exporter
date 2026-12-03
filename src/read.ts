/**
 * Read current byte (bytes) as varint number
 *
 * @param iterator Protobuf bytes iterator
 * @param byte Current byte
 */
export function readVarInt(
	iterator: ArrayIterator<number>,
	byte: number,
): number {
	let result: number = 0;

	let factor: number = 1;
	let current: number | undefined = byte;
	do {
		// In each iteration, we determine how much to increment result
		// We get increment from current byte - if there is next byte, it means we need to reduce first bit (flag saying there is next byte) - so we reduce 128 from current byte
		// We then use factor - as each byte is base of 128, factor is multiplied by 128 each iteration
		// Base 128 means each byte's increment is at some stage of the factor (1, 128, 16384, 2097152, ...)
		// - Let's compare to typical numbers - base 10 - each digit is at some stage of the factor (1, 10, 100, 1000, ...)
		// - This is same, but for bytes and base of 128

		const hasNext = current >= 128; // If first bit on left is 1 (meaning 128 (or more) - 128 in binary is 10000000)
		const increment = hasNext ? (current - 128) : current; // If it has next, we reduce the first bit - ie the 128
		result += increment * factor; // Use factor to get current increment (1, 128, 16384, 2097152, ...)

		if (!hasNext) {
			break;
		}

		current = iterator.next().value;
		factor *= 128; // Each next step has to be multiplied by 128 (as we are progressively getting bigger)
	} while (current !== undefined);

	return result;
}
