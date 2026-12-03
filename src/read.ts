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
		// In each iteration, look at current byte - take into account if it has next byte and the current factor
		// The factor determines how much to multipl each increment - because with each byte, we get higher at base 128 (1, 128, 16384, 2097152, ...)

		const hasNext = current >= 128; // If first bit on left is 1 (meaning 128 (or more) - which in binary is 10000000)
		const increment = hasNext ? (current - 128) : current; // How much on increment result by - if has next - reduce 128
		result += increment * factor; // Use factor to get current increment (1, 128, 16384, 2097152, ...)

		if (!hasNext) {
			break;
		}

		current = iterator.next().value;
		factor *= 128; // Each next step has to be multiplied by 128 (as we are progressively getting bigger)
	} while (current !== undefined);

	return result;
}
