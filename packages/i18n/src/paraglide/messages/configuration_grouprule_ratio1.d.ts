export { configuration_grouprule_ratio1 as "configuration.groupRule.ratio" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Grouprule_Ratio1Inputs = {};
/**
* | output |
* | --- |
* | "Share of the team" |
*
* @param {Configuration_Grouprule_Ratio1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_grouprule_ratio1: ((inputs?: Configuration_Grouprule_Ratio1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Grouprule_Ratio1Inputs, {
    locale?: "en" | "pt";
}, {}>;
