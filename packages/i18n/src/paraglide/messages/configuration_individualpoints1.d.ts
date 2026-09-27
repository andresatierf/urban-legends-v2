export { configuration_individualpoints1 as "configuration.individualPoints" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Individualpoints1Inputs = {};
/**
* | output |
* | --- |
* | "Individual points" |
*
* @param {Configuration_Individualpoints1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_individualpoints1: ((inputs?: Configuration_Individualpoints1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Individualpoints1Inputs, {
    locale?: "en" | "pt";
}, {}>;
