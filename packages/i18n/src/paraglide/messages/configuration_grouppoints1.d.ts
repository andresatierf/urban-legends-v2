export { configuration_grouppoints1 as "configuration.groupPoints" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Grouppoints1Inputs = {};
/**
* | output |
* | --- |
* | "Group points" |
*
* @param {Configuration_Grouppoints1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_grouppoints1: ((inputs?: Configuration_Grouppoints1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Grouppoints1Inputs, {
    locale?: "en" | "pt";
}, {}>;
