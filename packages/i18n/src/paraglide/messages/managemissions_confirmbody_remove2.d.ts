export { managemissions_confirmbody_remove2 as "manageMissions.confirmBody.remove" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Confirmbody_Remove2Inputs = {};
/**
* | output |
* | --- |
* | "The mission is deleted. This can't be undone." |
*
* @param {Managemissions_Confirmbody_Remove2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_confirmbody_remove2: ((inputs?: Managemissions_Confirmbody_Remove2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Confirmbody_Remove2Inputs, {
    locale?: "en" | "pt";
}, {}>;
