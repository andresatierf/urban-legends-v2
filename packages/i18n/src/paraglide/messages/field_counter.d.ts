export { field_counter as "field.counter" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Field_CounterInputs = {
    length: NonNullable<unknown>;
    max: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{length} of {max}" |
*
* @param {Field_CounterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const field_counter: ((inputs: Field_CounterInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Field_CounterInputs, {
    locale?: "en" | "pt";
}, {}>;
