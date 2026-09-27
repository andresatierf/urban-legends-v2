export { error_invalidtransition1 as "error.invalidTransition" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidtransition1Inputs = {};
/**
* | output |
* | --- |
* | "The competition can't move to that phase from where it is." |
*
* @param {Error_Invalidtransition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidtransition1: ((inputs?: Error_Invalidtransition1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidtransition1Inputs, {
    locale?: "en" | "pt";
}, {}>;
