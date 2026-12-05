export { error_invalidlinkedentry2 as "error.invalidLinkedEntry" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidlinkedentry2Inputs = {};
/**
* | output |
* | --- |
* | "Only your team's incomplete, pending or approved entries can be linked." |
*
* @param {Error_Invalidlinkedentry2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidlinkedentry2: ((inputs?: Error_Invalidlinkedentry2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidlinkedentry2Inputs, {
    locale?: "en" | "pt";
}, {}>;
