export { configuration_review_auto as "configuration.review.auto" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Review_AutoInputs = {};
/**
* | output |
* | --- |
* | "Automatic" |
*
* @param {Configuration_Review_AutoInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_review_auto: ((inputs?: Configuration_Review_AutoInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Review_AutoInputs, {
    locale?: "en" | "pt";
}, {}>;
