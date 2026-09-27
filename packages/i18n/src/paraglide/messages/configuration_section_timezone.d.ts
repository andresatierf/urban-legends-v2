export { configuration_section_timezone as "configuration.section.timezone" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Section_TimezoneInputs = {};
/**
* | output |
* | --- |
* | "Time zone" |
*
* @param {Configuration_Section_TimezoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_section_timezone: ((inputs?: Configuration_Section_TimezoneInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Section_TimezoneInputs, {
    locale?: "en" | "pt";
}, {}>;
