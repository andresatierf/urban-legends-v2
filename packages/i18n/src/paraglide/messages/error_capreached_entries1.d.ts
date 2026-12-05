export { error_capreached_entries1 as "error.capReached.entries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Capreached_Entries1Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "entry" |
* | "other" | "entries" |
*
* @param {Error_Capreached_Entries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_capreached_entries1: ((inputs: Error_Capreached_Entries1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Capreached_Entries1Inputs, {
    locale?: "en" | "pt";
}, {}>;
