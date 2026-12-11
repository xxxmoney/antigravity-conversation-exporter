import { describe, expect, test } from "vitest";
import { IndexedArrayIterator } from "../src/iterator";
import { getType } from "../src/type";
import { WireType } from "../src/types";

describe("getType", () => {
	test("type of varint number", () => {
		const bytes = [0b00001_000];
		const iterator = bytes.values();
		const type = getType(
			new IndexedArrayIterator(iterator),
			iterator.next().value!,
		);

		expect(type.fieldNumber).toEqual(1);
		expect(type.wireType).toEqual(WireType.VarInt);
		expect(type.length).toEqual(undefined);
	});

	test("type of varint number bigger field number", () => {
		const bytes = [0b1000_0000, 0b0000_0011];
		const iterator = bytes.values();
		const type = getType(
			new IndexedArrayIterator(iterator),
			iterator.next().value!,
		);

		expect(type.fieldNumber).toEqual(48);
		expect(type.wireType).toEqual(WireType.VarInt);
		expect(type.length).toEqual(undefined);
	});

	test("type of 64-bit number", () => {
		const bytes = [0b00001_001];
		const iterator = bytes.values();
		const type = getType(
			new IndexedArrayIterator(iterator),
			iterator.next().value!,
		);

		expect(type.fieldNumber).toEqual(1);
		expect(type.wireType).toEqual(WireType.Bit64);
		expect(type.length).toEqual(undefined);
	});

	test("type of length delimited", () => {
		const bytes = [0b00001_010, 0b0_0000_0001];
		const iterator = bytes.values();
		const type = getType(
			new IndexedArrayIterator(iterator),
			iterator.next().value!,
		);

		expect(type.fieldNumber).toEqual(1);
		expect(type.wireType).toEqual(WireType.LengthDelimited);
		expect(type.length).toEqual(1);
	});

	test("type of length delimited longer", () => {
		const bytes = [0b00001_010, 0b1_0000000, 0b0_0000001];
		const iterator = bytes.values();
		const type = getType(
			new IndexedArrayIterator(iterator),
			iterator.next().value!,
		);

		expect(type.fieldNumber).toEqual(1);
		expect(type.wireType).toEqual(WireType.LengthDelimited);
		expect(type.length).toEqual(128);
	});

	test("type of length delimited longer mixed", () => {
		const bytes = [0b00001_010, 0b1_0000001, 0b0_0000011];
		const iterator = bytes.values();
		const type = getType(
			new IndexedArrayIterator(iterator),
			iterator.next().value!,
		);

		expect(type.fieldNumber).toEqual(1);
		expect(type.wireType).toEqual(WireType.LengthDelimited);
		expect(type.length).toEqual(385);
	});

	test("type of 32-bit number", () => {
		const bytes = [0b00001_101];
		const iterator = bytes.values();
		const type = getType(
			new IndexedArrayIterator(iterator),
			iterator.next().value!,
		);

		expect(type.fieldNumber).toEqual(1);
		expect(type.wireType).toEqual(WireType.Bit32);
		expect(type.length).toEqual(undefined);
	});
});
