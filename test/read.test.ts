import { describe, expect, test } from "vitest";
import {readBit32, readVarInt} from "../src/read";

describe("readVarInt", () => {
	test.for([
		{ bytes: [0b0_0000001], expected: 1 },
		{ bytes: [0b1_0000101, 0b0_0000010], expected: 261 },
		{ bytes: [0b1_0000000, 0b0_0000001], expected: 128 },
		{ bytes: [0b1_0000000, 0b1_0000000, 0b0_0000001], expected: 16384 },
		{ bytes: [0b1_0000000, 0b1_0000000, 0b0_0000001], expected: 16384 },
	])(
		"readVarInt should read varint number from bytes as $expected",
		({ bytes, expected }) => {
			const iterator = bytes.values();
			const firstByte = iterator.next().value!;
			const result = readVarInt(iterator, firstByte);

			expect(result).toBe(expected);
		},
	);
});

describe("readBit32", () => {
	test.for([
		// No values - zero
		{ bytes: [0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000], expected: 0 },

		// First byte - factor 1
		{ bytes: [0b0000_0001, 0b0000_0000, 0b0000_0000, 0b0000_0000], expected: 1 },
		// Second byte - factor 256
		{ bytes: [0b0000_0000, 0b0000_0001, 0b0000_0000, 0b0000_0000], expected: 256 },
		// Third byte - factor 65,536
		{ bytes: [0b0000_0000, 0b0000_0000, 0b0000_0001, 0b0000_0000], expected: 65_536 },
		// Fourth byte - factor 16,777,216
		{ bytes: [0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0001], expected: 16_777_216 },

		// First byte full - 255 * 1 ("without" factor)
		{ bytes: [0b1111_1111, 0b0000_0000, 0b0000_0000, 0b0000_0000], expected: 255 * 1 },
		// Second byte full - 255 * 256 (one factor)
		{ bytes: [0b0000_00000, 0b1111_1111, 0b0000_0000, 0b0000_0000], expected: 255 * 256 },
		// Third byte full - 255 * 256*256 (two factor)
		{ bytes: [0b0000_00000, 0b0000_0000, 0b1111_1111, 0b0000_0000], expected: 255 * 256*256 },
		// Fourth byte full - 255 * 256*256 (three factor)
		{ bytes: [0b0000_00000, 0b0000_0000, 0b0000_0000, 0b1111_1111], expected: 255 * 256*256*256 },
	])(
		"readBit32 should read 32bit number from bytes as $expected",
		({ bytes, expected }) => {
			const iterator = bytes.values();
			const firstByte = iterator.next().value!;
			const result = readBit32(iterator, firstByte);

			expect(result).toBe(expected);
		},
	);
})
