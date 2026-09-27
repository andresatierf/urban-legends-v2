export { configuration_capscope1 as "configuration.capScope" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capscope1Inputs = {};
/**
* | output |
* | --- |
* | "Counted per" |
*
* @param {Configuration_Capscope1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capscope1: ((inputs?: Configuration_Capscope1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capscope1Inputs, {
    locale?: "en" | "pt";
}, {}>;
