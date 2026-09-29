export { home_needsyou1 as "home.needsYou" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Home_Needsyou1Inputs = {};
/**
* | output |
* | --- |
* | "Needs you" |
*
* @param {Home_Needsyou1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const home_needsyou1: ((inputs?: Home_Needsyou1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Home_Needsyou1Inputs, {
    locale?: "en" | "pt";
}, {}>;
