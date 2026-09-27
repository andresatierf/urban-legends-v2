export { configuration_section_caps as "configuration.section.caps" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Section_CapsInputs = {};
/**
* | output |
* | --- |
* | "Caps" |
*
* @param {Configuration_Section_CapsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_section_caps: ((inputs?: Configuration_Section_CapsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Section_CapsInputs, {
    locale?: "en" | "pt";
}, {}>;
