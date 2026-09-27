export { configuration_grouprule_count1 as "configuration.groupRule.count" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Grouprule_Count1Inputs = {};
/**
* | output |
* | --- |
* | "Number of people" |
*
* @param {Configuration_Grouprule_Count1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_grouprule_count1: ((inputs?: Configuration_Grouprule_Count1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Grouprule_Count1Inputs, {
    locale?: "en" | "pt";
}, {}>;
