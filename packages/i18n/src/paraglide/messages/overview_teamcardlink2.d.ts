export { overview_teamcardlink2 as "overview.teamCardLink" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Teamcardlink2Inputs = {};
/**
* | output |
* | --- |
* | "Open team" |
*
* @param {Overview_Teamcardlink2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_teamcardlink2: ((inputs?: Overview_Teamcardlink2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Teamcardlink2Inputs, {
    locale?: "en" | "pt";
}, {}>;
