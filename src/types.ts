export interface Type {
	/**
	 * Number starting from 1 to represent the field
	 * Used for mapping to .proto schema
	 *
	 * Everything from left except 3 bits from right
	 */
	fieldNumber: number;
	/**
	 * Number to represent specific type
	 * Used to determine how to read the value
	 *
	 * 3 bits from right from the byte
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
	Bit32 = 5,
}

export interface ConversationDbItem {
	id: number;
	stepPayload: Uint8Array;
	stepType: StepType;
}

export interface ConversationSummaryDbItem {
	conversationId: string;
	title: string;
	preview: string;
	killed: boolean;
}

export interface ParsedItem {
	type: Type;
	value: number | bigint | string | ParsedItem[] | Byte[];
}

/**
 * Same as number, just used for clarity - in methods that work with numbers as bytes
 */
export type Byte = number;

export enum StepType {
	User = 14,
	LLM = 15,
}

export interface ConversationStep {
	text: string;
	data: ParsedItem[];
}

export interface ConversationExport {
	conversationId: string;
	conversationName: string;
	conversationTexts: string[];
}
