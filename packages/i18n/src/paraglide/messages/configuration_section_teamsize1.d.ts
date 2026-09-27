export { configuration_section_teamsize1 as "configuration.section.teamSize" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Section_Teamsize1Inputs = {};
/**
* | output |
* | --- |
* | "Team size" |
*
* @param {Configuration_Section_Teamsize1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_section_teamsize1: ((inputs?: Configuration_Section_Teamsize1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Section_Teamsize1Inputs, {
    locale?: "en" | "pt";
}, {}>;
