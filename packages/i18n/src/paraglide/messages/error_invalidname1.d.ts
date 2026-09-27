export { error_invalidname1 as "error.invalidName" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidname1Inputs = {};
/**
* | output |
* | --- |
* | "A team name needs 1 to 40 characters." |
*
* @param {Error_Invalidname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidname1: ((inputs?: Error_Invalidname1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidname1Inputs, {
    locale?: "en" | "pt";
}, {}>;
