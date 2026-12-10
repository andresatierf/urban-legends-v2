export { common_counter as "common.counter" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Common_CounterInputs = {
    count: NonNullable<unknown>;
    limit: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{count} of {limit}" |
*
* @param {Common_CounterInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const common_counter: ((inputs: Common_CounterInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Common_CounterInputs, {
    locale?: "en" | "pt";
}, {}>;
