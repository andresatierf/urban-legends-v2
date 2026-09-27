export { overview_nextstep1 as "overview.nextStep" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Overview_Nextstep1Inputs = {};
/**
* | output |
* | --- |
* | "Next step" |
*
* @param {Overview_Nextstep1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const overview_nextstep1: ((inputs?: Overview_Nextstep1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Overview_Nextstep1Inputs, {
    locale?: "en" | "pt";
}, {}>;
