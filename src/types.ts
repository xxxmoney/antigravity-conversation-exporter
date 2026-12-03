
export interface Type {
    /**
     Number starting from 1 to represent the field
     5 bits from left
     Used for mapping to .proto schema
     */
    fieldNumber: number;
    /**
     Number to represent specific type
     3 bits from right
     Such types are:
        0 - varint, 1 - 64-bit, 2 - length-delimited (like string or bytes), 5 - 32-bit
     */
    wireType: number;
    /**
     Length of the value when available (for string and bytes)
     */
    length?: number;
}

export interface ParsedItem {
    type: Type,
    value: number | string | ParsedItem
}
