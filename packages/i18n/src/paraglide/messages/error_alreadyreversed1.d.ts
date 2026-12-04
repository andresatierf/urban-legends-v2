export { error_alreadyreversed1 as "error.alreadyReversed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Alreadyreversed1Inputs = {};
/**
* | output |
* | --- |
* | "That adjustment has already been reversed." |
*
* @param {Error_Alreadyreversed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_alreadyreversed1: ((inputs?: Error_Alreadyreversed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Alreadyreversed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
