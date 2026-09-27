export { overview_nextsteplink2 as "overview.nextStepLink" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Nextsteplink2Inputs = {};
/**
* | output |
* | --- |
* | "Go to Lifecycle" |
*
* @param {Overview_Nextsteplink2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_nextsteplink2: ((inputs?: Overview_Nextsteplink2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Nextsteplink2Inputs, {
    locale?: "en" | "pt";
}, {}>;
