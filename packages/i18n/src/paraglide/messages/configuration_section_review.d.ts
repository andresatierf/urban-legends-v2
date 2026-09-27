export { configuration_section_review as "configuration.section.review" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Section_ReviewInputs = {};
/**
* | output |
* | --- |
* | "Review" |
*
* @param {Configuration_Section_ReviewInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_section_review: ((inputs?: Configuration_Section_ReviewInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Section_ReviewInputs, {
    locale?: "en" | "pt";
}, {}>;
