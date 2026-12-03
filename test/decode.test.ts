import { describe, expect, test } from "vitest";
import { getType } from "../src/decode";
import { WireType } from "../src/types";

describe("getType", () => {
    test("type of varint number", () => {
        const bytes = [0b00001_000];
        const type = getType(bytes.values(), bytes[0]);

        expect(type.fieldNumber).toEqual(1);
        expect(type.wireType).toEqual(WireType.VarInt);
        expect(type.length).toEqual(undefined);
    });

    test("type of 64-bit number", () => {
        const bytes = [0b00001_001];
        const type = getType(bytes.values(), bytes[0]);

        expect(type.fieldNumber).toEqual(1);
        expect(type.wireType).toEqual(WireType.Bit64);
        expect(type.length).toEqual(undefined);
    });

    // TODO
    // test("type of varint number", () => {
    //     const bytes = [0b00001_010, 0b0_0000001];
    //     const type = getType(bytes.values(), bytes[0]);
    //
    //     expect(type.fieldNumber).toEqual(1);
    //     expect(type.wireType).toEqual(WireType.LengthDelimited);
    //     expect(type.length).toEqual(undefined);
    // });

    test("type of 32-bit number", () => {
        const bytes = [0b00001_101];
        const type = getType(bytes.values(), bytes[0]);

        expect(type.fieldNumber).toEqual(1);
        expect(type.wireType).toEqual(WireType.Bit32);
        expect(type.length).toEqual(undefined);
    });
});


