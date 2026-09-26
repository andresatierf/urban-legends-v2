export { section_configuration as "section.configuration" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Section_ConfigurationInputs = {};
/**
* | output |
* | --- |
* | "Configuration" |
*
* @param {Section_ConfigurationInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const section_configuration: ((inputs?: Section_ConfigurationInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Section_ConfigurationInputs, {
    locale?: "en" | "pt";
}, {}>;
