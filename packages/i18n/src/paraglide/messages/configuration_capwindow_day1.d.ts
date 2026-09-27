export { configuration_capwindow_day1 as "configuration.capWindow.day" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Capwindow_Day1Inputs = {};
/**
* | output |
* | --- |
* | "Day" |
*
* @param {Configuration_Capwindow_Day1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_capwindow_day1: ((inputs?: Configuration_Capwindow_Day1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Capwindow_Day1Inputs, {
    locale?: "en" | "pt";
}, {}>;
