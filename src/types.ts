
export interface Type {
    /**
     * Number starting from 1 to represent the field
     *
     * 5 bits from left
     *
     * Used for mapping to .proto schema
     */
    fieldNumber: number;
    /**
     * Number to represent specific type
     * 3 bits from right
     * Such types are:
        0 - varint, 1 - 64-bit, 2 - , 5 - 32-bit
     */
    wireType: WireType;
    /**
     * Length of the value when available (for string and bytes)
     */
    length?: number;
}

export enum WireType {
    /**
     * Space efficient integer - takes bytes it only needs
     */
    VarInt = 0,
    /**
     * 64-bit number
     */
    Bit64 = 1,
    /**
     * length-delimited (like string or bytes)
     */
    LengthDelimited = 2,
    /**
     * 32-bit number
     */
    Bit32 = 5
}

export interface ParsedItem {
    type: Type,
    value: number | string | ParsedItem[]
}
