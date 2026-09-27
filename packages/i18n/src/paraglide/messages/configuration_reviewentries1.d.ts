export { configuration_reviewentries1 as "configuration.reviewEntries" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Configuration_Reviewentries1Inputs = {};
/**
* | output |
* | --- |
* | "Entries" |
*
* @param {Configuration_Reviewentries1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const configuration_reviewentries1: ((inputs?: Configuration_Reviewentries1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Configuration_Reviewentries1Inputs, {
    locale?: "en" | "pt";
}, {}>;
