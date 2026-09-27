export { configuration_capcounts_all1 as "configuration.capCounts.all" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capcounts_All1Inputs = {};
/**
* | output |
* | --- |
* | "All entries" |
*
* @param {Configuration_Capcounts_All1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capcounts_all1: ((inputs?: Configuration_Capcounts_All1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capcounts_All1Inputs, {
    locale?: "en" | "pt";
}, {}>;
