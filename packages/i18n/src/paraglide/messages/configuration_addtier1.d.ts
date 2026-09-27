export { configuration_addtier1 as "configuration.addTier" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Addtier1Inputs = {};
/**
* | output |
* | --- |
* | "Add tier" |
*
* @param {Configuration_Addtier1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_addtier1: ((inputs?: Configuration_Addtier1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Addtier1Inputs, {
    locale?: "en" | "pt";
}, {}>;
