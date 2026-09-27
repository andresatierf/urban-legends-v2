export { configuration_newtierlabel2 as "configuration.newTierLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Newtierlabel2Inputs = {};
/**
* | output |
* | --- |
* | "New tier label" |
*
* @param {Configuration_Newtierlabel2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_newtierlabel2: ((inputs?: Configuration_Newtierlabel2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Newtierlabel2Inputs, {
    locale?: "en" | "pt";
}, {}>;
