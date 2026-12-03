import { describe, expect, test } from "vitest";
import { getType } from "../src/decode";
import { WireType } from "../src/types";

describe("getType", () => {
    test("type of varint number", () => {
        const bytes = [0b00001000];
        const type = getType(bytes.values(), bytes[0]);

        expect(type.fieldNumber).toEqual(1);
        expect(type.wireType).toEqual(WireType.VarInt);
        expect(type.length).toEqual(undefined);
    });

    test("type of 64-bit number", () => {
        const bytes = [0b00001001];
        const type = getType(bytes.values(), bytes[0]);

        expect(type.fieldNumber).toEqual(1);
        expect(type.wireType).toEqual(WireType.Bit64);
        expect(type.length).toEqual(undefined);
    });

    test("type of 32-bit number", () => {
        const bytes = [0b00001101];
        const type = getType(bytes.values(), bytes[0]);

        expect(type.fieldNumber).toEqual(1);
        expect(type.wireType).toEqual(WireType.Bit32);
        expect(type.length).toEqual(undefined);
    });
});


