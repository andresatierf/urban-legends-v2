export { error_teamclosed1 as "error.teamClosed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Teamclosed1Inputs = {};
/**
* | output |
* | --- |
* | "That team isn't taking join requests." |
*
* @param {Error_Teamclosed1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_teamclosed1: ((inputs?: Error_Teamclosed1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Teamclosed1Inputs, {
    locale?: "en" | "pt";
}, {}>;
