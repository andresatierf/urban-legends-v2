export { managemissions_confirmbody_reopen2 as "manageMissions.confirmBody.reopen" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Confirmbody_Reopen2Inputs = {};
/**
* | output |
* | --- |
* | "Teams can claim it again. Players aren't notified again." |
*
* @param {Managemissions_Confirmbody_Reopen2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_confirmbody_reopen2: ((inputs?: Managemissions_Confirmbody_Reopen2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Confirmbody_Reopen2Inputs, {
    locale?: "en" | "pt";
}, {}>;
