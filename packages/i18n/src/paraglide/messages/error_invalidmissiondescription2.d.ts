export { error_invalidmissiondescription2 as "error.invalidMissionDescription" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Invalidmissiondescription2Inputs = {};
/**
* | output |
* | --- |
* | "A mission criterion needs 1 to 2,000 characters." |
*
* @param {Error_Invalidmissiondescription2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_invalidmissiondescription2: ((inputs?: Error_Invalidmissiondescription2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Invalidmissiondescription2Inputs, {
    locale?: "en" | "pt";
}, {}>;
