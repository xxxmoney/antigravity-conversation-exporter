import { describe, expect, test } from "vitest";
import { readVarInt } from "../src/read";

describe("readVarInt", () => {
	test.for([{ bytes: [0b1_0000101, 0b0_0000010], expected: 261 }])(
		"readVarInt should read varint number from bytes as $expected",
		({ bytes, expected }) => {
			const iterator = bytes.values();
			const firstByte = iterator.next().value!;
			const result = readVarInt(iterator, firstByte);

			expect(result).toBe(expected);
		},
	);
});
