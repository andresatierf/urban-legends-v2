export { configuration_capcounts1 as "configuration.capCounts" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capcounts1Inputs = {};
/**
* | output |
* | --- |
* | "Counts" |
*
* @param {Configuration_Capcounts1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capcounts1: ((inputs?: Configuration_Capcounts1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capcounts1Inputs, {
    locale?: "en" | "pt";
}, {}>;
