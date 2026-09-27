export { error_requestresolved1 as "error.requestResolved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Requestresolved1Inputs = {};
/**
* | output |
* | --- |
* | "That request has already been answered." |
*
* @param {Error_Requestresolved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_requestresolved1: ((inputs?: Error_Requestresolved1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Requestresolved1Inputs, {
    locale?: "en" | "pt";
}, {}>;
