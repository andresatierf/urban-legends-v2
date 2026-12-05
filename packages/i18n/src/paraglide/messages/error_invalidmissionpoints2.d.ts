export { error_invalidmissionpoints2 as "error.invalidMissionPoints" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidmissionpoints2Inputs = {};
/**
* | output |
* | --- |
* | "A mission awards a whole number of points from 1 to 1,000." |
*
* @param {Error_Invalidmissionpoints2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidmissionpoints2: ((inputs?: Error_Invalidmissionpoints2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidmissionpoints2Inputs, {
    locale?: "en" | "pt";
}, {}>;
