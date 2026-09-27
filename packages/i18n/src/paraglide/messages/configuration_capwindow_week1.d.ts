export { configuration_capwindow_week1 as "configuration.capWindow.week" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capwindow_Week1Inputs = {};
/**
* | output |
* | --- |
* | "Week" |
*
* @param {Configuration_Capwindow_Week1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capwindow_week1: ((inputs?: Configuration_Capwindow_Week1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capwindow_Week1Inputs, {
    locale?: "en" | "pt";
}, {}>;
