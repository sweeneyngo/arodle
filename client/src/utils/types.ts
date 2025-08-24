// types.ts

/**
 * Generates a union type of numbers from 0 to N.
 * @template N - The upper limit (exclusive).
 * @template Acc - Accumulator for recursion.
 * @returns A union type of numbers from 0 to N-1.
 */
type Enumerate<N extends number, Acc extends number[] = []> = Acc["length"] extends N
  ? Acc[number]
  : Enumerate<N, [...Acc, Acc["length"]]>

/**
 * Generates a range type from L (inclusive) to H (exclusive).
 * @template L - The lower limit (inclusive).
 * @template H - The upper limit (exclusive).
 * @returns A union type of numbers from L to H-1.
 */
type Range<L extends number, H extends number> = Exclude<Enumerate<H>, Enumerate<L>>

/**
 * Represents a stage in a process, ranging from 0 to 5.
 */
export type Stage = Range<0, 6>
