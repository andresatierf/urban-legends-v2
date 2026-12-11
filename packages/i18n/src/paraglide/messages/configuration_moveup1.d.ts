export { configuration_moveup1 as "configuration.moveUp" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Moveup1Inputs = {};
/**
* | output |
* | --- |
* | "Move up" |
*
* @param {Configuration_Moveup1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_moveup1: ((inputs?: Configuration_Moveup1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Moveup1Inputs, {
    locale?: "en" | "pt";
}, {}>;
