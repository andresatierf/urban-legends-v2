export { managemissions_confirmbody_open2 as "manageMissions.confirmBody.open" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Confirmbody_Open2Inputs = {};
/**
* | output |
* | --- |
* | "Every Player is notified and Teams can claim it. An opened mission can't be deleted." |
*
* @param {Managemissions_Confirmbody_Open2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_confirmbody_open2: ((inputs?: Managemissions_Confirmbody_Open2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Confirmbody_Open2Inputs, {
    locale?: "en" | "pt";
}, {}>;
