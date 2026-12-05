export { managemissions_unlimited1 as "manageMissions.unlimited" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Unlimited1Inputs = {};
/**
* | output |
* | --- |
* | "Unlimited" |
*
* @param {Managemissions_Unlimited1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_unlimited1: ((inputs?: Managemissions_Unlimited1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Unlimited1Inputs, {
    locale?: "en" | "pt";
}, {}>;
