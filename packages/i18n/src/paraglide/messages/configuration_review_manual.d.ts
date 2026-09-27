export { configuration_review_manual as "configuration.review.manual" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Review_ManualInputs = {};
/**
* | output |
* | --- |
* | "Manual" |
*
* @param {Configuration_Review_ManualInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_review_manual: ((inputs?: Configuration_Review_ManualInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Review_ManualInputs, {
    locale?: "en" | "pt";
}, {}>;
