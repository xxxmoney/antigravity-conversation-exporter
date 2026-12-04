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
		{ bytes: [0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000], expected: 0 },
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
