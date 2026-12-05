export { error_claimpending1 as "error.claimPending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Claimpending1Inputs = {};
/**
* | output |
* | --- |
* | "This team already has a claim for this mission awaiting review." |
*
* @param {Error_Claimpending1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_claimpending1: ((inputs?: Error_Claimpending1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Claimpending1Inputs, {
    locale?: "en" | "pt";
}, {}>;
