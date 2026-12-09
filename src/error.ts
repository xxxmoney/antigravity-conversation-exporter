import type { Byte } from "./types";

export class ByteError extends Error {
	constructor(
		message: string,
		index: number,
		byte: Byte,
		length: number | undefined = undefined,
	) {
		super(
			`${message}: index: '${index}', byte: '${byte}', length: '${length ?? ""}'`,
		);
	}
}

export function isError(value: unknown) {
	return value instanceof ByteError || value instanceof Error;
}
