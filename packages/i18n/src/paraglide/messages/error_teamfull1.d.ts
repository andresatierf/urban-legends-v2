export { error_teamfull1 as "error.teamFull" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Teamfull1Inputs = {};
/**
* | output |
* | --- |
* | "That team is full." |
*
* @param {Error_Teamfull1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_teamfull1: ((inputs?: Error_Teamfull1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Teamfull1Inputs, {
    locale?: "en" | "pt";
}, {}>;
