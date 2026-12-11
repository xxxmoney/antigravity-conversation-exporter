import { describe, expect, test } from "vitest";
import { IndexedArrayIterator } from "../src/iterator";
import {
	readBit32,
	readBit64,
	readLengthDelimited,
	readVarInt,
} from "../src/read";
import { type ParsedItem, WireType } from "../src/types";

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
			const result = readVarInt(new IndexedArrayIterator(iterator), firstByte);

			expect(result).toBe(expected);
		},
	);
});

describe("readBit32", () => {
	test.for([
		// No values - zero
		{
			bytes: [0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000],
			expected: 0,
		},

		// First byte - factor 1
		{
			bytes: [0b0000_0001, 0b0000_0000, 0b0000_0000, 0b0000_0000],
			expected: 1,
		},
		// Second byte - factor 256
		{
			bytes: [0b0000_0000, 0b0000_0001, 0b0000_0000, 0b0000_0000],
			expected: 256,
		},
		// Third byte - factor 65,536
		{
			bytes: [0b0000_0000, 0b0000_0000, 0b0000_0001, 0b0000_0000],
			expected: 65_536,
		},
		// Fourth byte - factor 16,777,216
		{
			bytes: [0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0001],
			expected: 16_777_216,
		},

		// First byte full - 255 * 1 ("without" factor)
		{
			bytes: [0b1111_1111, 0b0000_0000, 0b0000_0000, 0b0000_0000],
			expected: 255 * 1,
		},
		// Second byte full - 255 * 256 (one factor)
		{
			bytes: [0b0000_00000, 0b1111_1111, 0b0000_0000, 0b0000_0000],
			expected: 255 * 256,
		},
		// Third byte full - 255 * 256*256 (two factor)
		{
			bytes: [0b0000_00000, 0b0000_0000, 0b1111_1111, 0b0000_0000],
			expected: 255 * 256 * 256,
		},
		// Fourth byte full - 255 * 256*256 (three factor)
		{
			bytes: [0b0000_00000, 0b0000_0000, 0b0000_0000, 0b1111_1111],
			expected: 255 * 256 * 256 * 256,
		},
	])(
		"readBit32 should read 32bit number from bytes as $expected",
		({ bytes, expected }) => {
			const iterator = bytes.values();
			const firstByte = iterator.next().value!;
			const result = readBit32(new IndexedArrayIterator(iterator), firstByte);

			expect(result).toBe(expected);
		},
	);
});

describe("readBit64", () => {
	test.for([
		// No values - zero
		{
			bytes: [
				0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 0n,
		},

		// First byte - factor 1
		{
			bytes: [
				0b0000_0001, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 1n,
		},
		// Second byte - factor 256
		{
			bytes: [
				0b0000_0000, 0b0000_0001, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 256n,
		},
		// Third byte - factor 65,536
		{
			bytes: [
				0b0000_0000, 0b0000_0000, 0b0000_0001, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 65_536n,
		},
		// Fourth byte - factor 16,777,216
		{
			bytes: [
				0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0001, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 16_777_216n,
		},
		// Fifth byte - factor 4,294,967,296
		{
			bytes: [
				0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0001,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 4_294_967_296n,
		},
		// Sixth byte - factor 1,099,511,627,776
		{
			bytes: [
				0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0001, 0b0000_0000, 0b0000_0000,
			],
			expected: 1_099_511_627_776n,
		},
		// Seventh byte - factor 281,474,976,710,656
		{
			bytes: [
				0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0001, 0b0000_0000,
			],
			expected: 281_474_976_710_656n,
		},
		// Eighth byte - factor 72,057,594,037,927,936
		{
			bytes: [
				0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0001,
			],
			expected: 72_057_594_037_927_936n,
		},

		// First byte full - 255 * 1 ("without" factor)
		{
			bytes: [
				0b1111_1111, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 255n * 1n,
		},
		// Second byte full - 255 * 256 (one factor)
		{
			bytes: [
				0b0000_00000, 0b1111_1111, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 255n * 256n,
		},
		// Third byte full - 255 * 256*256 (two factor)
		{
			bytes: [
				0b0000_00000, 0b0000_0000, 0b1111_1111, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 255n * 256n * 256n,
		},
		// Fourth byte full - 255 * 256*256 (three factor)
		{
			bytes: [
				0b0000_00000, 0b0000_0000, 0b0000_0000, 0b1111_1111, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 255n * 256n * 256n * 256n,
		},
		// Fifth byte full - 255 * 256*256 (four factor)
		{
			bytes: [
				0b0000_00000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b1111_1111,
				0b0000_0000, 0b0000_0000, 0b0000_0000,
			],
			expected: 255n * 256n * 256n * 256n * 256n,
		},
		// Sixth byte full - 255 * 256*256 (five factor)
		{
			bytes: [
				0b0000_00000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b1111_1111, 0b0000_0000, 0b0000_0000,
			],
			expected: 255n * 256n * 256n * 256n * 256n * 256n,
		},
		// Seventh byte full - 255 * 256*256 (six factor)
		{
			bytes: [
				0b0000_00000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b1111_1111, 0b0000_0000,
			],
			expected: 255n * 256n * 256n * 256n * 256n * 256n * 256n,
		},
		// Eighth byte full - 255 * 256*256 (seven factor)
		{
			bytes: [
				0b0000_00000, 0b0000_0000, 0b0000_0000, 0b0000_0000, 0b0000_0000,
				0b0000_0000, 0b0000_0000, 0b1111_1111,
			],
			expected: 255n * 256n * 256n * 256n * 256n * 256n * 256n * 256n,
		},
	])(
		"readBit64 should read 64bit number from bytes as $expected",
		({ bytes, expected }) => {
			const iterator = bytes.values();
			const firstByte = iterator.next().value!;
			const result = readBit64(new IndexedArrayIterator(iterator), firstByte);

			expect(result).toBe(expected);
		},
	);
});

describe("readLengthDelimited", () => {
	test.for([
		// 'h', 'e', 'l', 'l', 'o'
		{
			bytes: [0b0110_1000, 0b0110_0101, 0b0110_1100, 0b0110_1100, 0b0110_1111],
			length: 5,
			expected: "hello",
		},
		// 'x', 'd', 'x'
		{
			bytes: [0b0111_1000, 0b0110_0100, 0b0111_1000],
			length: 3,
			expected: "xdx",
		},
		// Tag (field 1 wireType LEN), Length 2, 'o', 'k'
		{
			bytes: [0b00001_010, 0b0_0000010, 0b0110_1111, 0b0110_1011],
			length: 4,
			expected: [
				{
					value: "ok",
					type: {
						fieldNumber: 1,
						wireType: WireType.LengthDelimited,
						length: 2,
					},
				},
			] as ParsedItem[],
		},
	])(
		"readVarInt should read varint number from bytes as $expected",
		({ bytes, length, expected }) => {
			const iterator = bytes.values();
			const firstByte = iterator.next().value!;
			const result = readLengthDelimited(
				new IndexedArrayIterator(iterator),
				firstByte,
				length,
			);

			expect(result).toStrictEqual(expected);
		},
	);
});
