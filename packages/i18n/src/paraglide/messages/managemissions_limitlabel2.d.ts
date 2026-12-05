export { managemissions_limitlabel2 as "manageMissions.limitLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Limitlabel2Inputs = {};
/**
* | output |
* | --- |
* | "Completions per team" |
*
* @param {Managemissions_Limitlabel2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_limitlabel2: ((inputs?: Managemissions_Limitlabel2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Limitlabel2Inputs, {
    locale?: "en" | "pt";
}, {}>;
