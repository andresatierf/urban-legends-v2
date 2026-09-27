export { configuration_capcounts_group1 as "configuration.capCounts.group" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capcounts_Group1Inputs = {};
/**
* | output |
* | --- |
* | "Group entries only" |
*
* @param {Configuration_Capcounts_Group1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capcounts_group1: ((inputs?: Configuration_Capcounts_Group1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capcounts_Group1Inputs, {
    locale?: "en" | "pt";
}, {}>;
