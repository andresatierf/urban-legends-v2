export { configuration_timezonelocked1 as "configuration.timezoneLocked" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Timezonelocked1Inputs = {};
/**
* | output |
* | --- |
* | "The time zone can only change while the competition is a draft." |
*
* @param {Configuration_Timezonelocked1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_timezonelocked1: ((inputs?: Configuration_Timezonelocked1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Timezonelocked1Inputs, {
    locale?: "en" | "pt";
}, {}>;
