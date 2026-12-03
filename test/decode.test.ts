import { describe, expect, test } from "vitest";
import { getType } from "../src/decode";

describe("getType", () => {
    test("type of varint", () => {
        const bytes = [0b00001000]; // Field number 1, wire type 0
        const type = getType(bytes.values(), bytes[0]);

        expect(type.fieldNumber).toEqual(1);
        expect(type.wireType).toEqual(0);
        expect(type.length).toEqual(undefined);
    });
});


