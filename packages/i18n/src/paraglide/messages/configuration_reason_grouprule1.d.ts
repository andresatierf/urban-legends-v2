export { configuration_reason_grouprule1 as "configuration.reason.groupRule" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reason_Grouprule1Inputs = {};
/**
* | output |
* | --- |
* | "How much of the Team an Entry needs for group points." |
*
* @param {Configuration_Reason_Grouprule1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reason_grouprule1: ((inputs?: Configuration_Reason_Grouprule1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reason_Grouprule1Inputs, {
    locale?: "en" | "pt";
}, {}>;
