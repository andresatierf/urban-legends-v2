export { configuration_tierlabel1 as "configuration.tierLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Tierlabel1Inputs = {};
/**
* | output |
* | --- |
* | "Label" |
*
* @param {Configuration_Tierlabel1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_tierlabel1: ((inputs?: Configuration_Tierlabel1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Tierlabel1Inputs, {
    locale?: "en" | "pt";
}, {}>;
