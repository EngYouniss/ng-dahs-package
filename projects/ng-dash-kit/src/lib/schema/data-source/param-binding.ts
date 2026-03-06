// schema/data-source/param-binding.ts

/**
 * ربط قيمة بمتغير أو قيمة ثابتة.
 */
export type ParamBinding =
    | { fromVariable: string }
    | { value: unknown };