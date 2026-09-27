export { configuration_section_tiers as "configuration.section.tiers" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Section_TiersInputs = {};
/**
* | output |
* | --- |
* | "Tiers" |
*
* @param {Configuration_Section_TiersInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_section_tiers: ((inputs?: Configuration_Section_TiersInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Section_TiersInputs, {
    locale?: "en" | "pt";
}, {}>;
