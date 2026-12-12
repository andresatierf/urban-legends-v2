export { configuration_reason_review as "configuration.reason.review" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reason_ReviewInputs = {};
/**
* | output |
* | --- |
* | "Whether a Reviewer checks each item before it scores." |
*
* @param {Configuration_Reason_ReviewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reason_review: ((inputs?: Configuration_Reason_ReviewInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reason_ReviewInputs, {
    locale?: "en" | "pt";
}, {}>;
