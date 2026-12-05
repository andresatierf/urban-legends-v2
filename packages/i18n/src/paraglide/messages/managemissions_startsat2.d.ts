export { managemissions_startsat2 as "manageMissions.startsAt" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Startsat2Inputs = {};
/**
* | output |
* | --- |
* | "Starts" |
*
* @param {Managemissions_Startsat2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_startsat2: ((inputs?: Managemissions_Startsat2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Startsat2Inputs, {
    locale?: "en" | "pt";
}, {}>;
