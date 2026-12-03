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

	let current: number | undefined = byte;
	do {
		// In each iteration, look at current byte - take into account if it has next byte and if it is continuation of previous byte

		const isContinuation = result !== 0; // If result is not 0, it means this is one of the next bytes of the number
		const hasNext = current >= 128; // If first bit on left is 1 (meaning 128 or more - which in binary is 10000000)
		const increment = hasNext ? (current - 128) : current; // How much on increment result by - if has next - reduce 128
		result += !hasNext && isContinuation ? (increment * 128) : increment; // When it has no next and is continuation - multiply increment by 128

		if (!hasNext) {
			break;
		}

		current = iterator.next().value;
	} while (current !== undefined);

	return result;
}
