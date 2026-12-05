export { managemissions_emptytitle2 as "manageMissions.emptyTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Emptytitle2Inputs = {};
/**
* | output |
* | --- |
* | "No missions yet" |
*
* @param {Managemissions_Emptytitle2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_emptytitle2: ((inputs?: Managemissions_Emptytitle2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Emptytitle2Inputs, {
    locale?: "en" | "pt";
}, {}>;
