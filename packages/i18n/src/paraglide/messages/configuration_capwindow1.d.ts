export { configuration_capwindow1 as "configuration.capWindow" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capwindow1Inputs = {};
/**
* | output |
* | --- |
* | "Window" |
*
* @param {Configuration_Capwindow1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capwindow1: ((inputs?: Configuration_Capwindow1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capwindow1Inputs, {
    locale?: "en" | "pt";
}, {}>;
