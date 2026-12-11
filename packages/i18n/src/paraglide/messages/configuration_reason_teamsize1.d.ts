export { configuration_reason_teamsize1 as "configuration.reason.teamSize" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reason_Teamsize1Inputs = {};
/**
* | output |
* | --- |
* | "The fewest and most people a Team can have." |
*
* @param {Configuration_Reason_Teamsize1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reason_teamsize1: ((inputs?: Configuration_Reason_Teamsize1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reason_Teamsize1Inputs, {
    locale?: "en" | "pt";
}, {}>;
