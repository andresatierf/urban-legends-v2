export { configuration_addcap1 as "configuration.addCap" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Addcap1Inputs = {};
/**
* | output |
* | --- |
* | "Add cap" |
*
* @param {Configuration_Addcap1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_addcap1: ((inputs?: Configuration_Addcap1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Addcap1Inputs, {
    locale?: "en" | "pt";
}, {}>;
