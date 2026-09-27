export { overview_jointitle1 as "overview.joinTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Jointitle1Inputs = {};
/**
* | output |
* | --- |
* | "Join the competition" |
*
* @param {Overview_Jointitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_jointitle1: ((inputs?: Overview_Jointitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Jointitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
