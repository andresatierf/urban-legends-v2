export { managemissions_endsat2 as "manageMissions.endsAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Endsat2Inputs = {};
/**
* | output |
* | --- |
* | "Ends" |
*
* @param {Managemissions_Endsat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_endsat2: ((inputs?: Managemissions_Endsat2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Endsat2Inputs, {
    locale?: "en" | "pt";
}, {}>;
