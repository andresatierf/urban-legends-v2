export { managemissions_changedmeanwhile2 as "manageMissions.changedMeanwhile" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Changedmeanwhile2Inputs = {};
/**
* | output |
* | --- |
* | "This mission changed in the meantime. Check it and try again." |
*
* @param {Managemissions_Changedmeanwhile2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_changedmeanwhile2: ((inputs?: Managemissions_Changedmeanwhile2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Changedmeanwhile2Inputs, {
    locale?: "en" | "pt";
}, {}>;
