export { configuration_movedown1 as "configuration.moveDown" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Movedown1Inputs = {};
/**
* | output |
* | --- |
* | "Move down" |
*
* @param {Configuration_Movedown1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_movedown1: ((inputs?: Configuration_Movedown1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Movedown1Inputs, {
    locale?: "en" | "pt";
}, {}>;
