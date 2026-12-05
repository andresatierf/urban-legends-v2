export { error_invalidmissiontitle2 as "error.invalidMissionTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidmissiontitle2Inputs = {};
/**
* | output |
* | --- |
* | "A mission title needs 1 to 80 characters." |
*
* @param {Error_Invalidmissiontitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidmissiontitle2: ((inputs?: Error_Invalidmissiontitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidmissiontitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
