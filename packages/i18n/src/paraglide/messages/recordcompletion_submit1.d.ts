export { recordcompletion_submit1 as "recordCompletion.submit" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Submit1Inputs = {};
/**
* | output |
* | --- |
* | "Record" |
*
* @param {Recordcompletion_Submit1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_submit1: ((inputs?: Recordcompletion_Submit1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Submit1Inputs, {
    locale?: "en" | "pt";
}, {}>;
