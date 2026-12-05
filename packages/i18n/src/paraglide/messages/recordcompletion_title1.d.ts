export { recordcompletion_title1 as "recordCompletion.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Recordcompletion_Title1Inputs = {};
/**
* | output |
* | --- |
* | "Record a completion" |
*
* @param {Recordcompletion_Title1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const recordcompletion_title1: ((inputs?: Recordcompletion_Title1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Recordcompletion_Title1Inputs, {
    locale?: "en" | "pt";
}, {}>;
