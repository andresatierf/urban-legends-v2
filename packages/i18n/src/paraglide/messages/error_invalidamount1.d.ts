export { error_invalidamount1 as "error.invalidAmount" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidamount1Inputs = {};
/**
* | output |
* | --- |
* | "An adjustment needs a non-zero whole number of points, up to 10,000 either way." |
*
* @param {Error_Invalidamount1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidamount1: ((inputs?: Error_Invalidamount1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidamount1Inputs, {
    locale?: "en" | "pt";
}, {}>;
