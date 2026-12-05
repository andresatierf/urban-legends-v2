export { managemissions_pointslabel2 as "manageMissions.pointsLabel" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Pointslabel2Inputs = {};
/**
* | output |
* | --- |
* | "Points" |
*
* @param {Managemissions_Pointslabel2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_pointslabel2: ((inputs?: Managemissions_Pointslabel2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Pointslabel2Inputs, {
    locale?: "en" | "pt";
}, {}>;
