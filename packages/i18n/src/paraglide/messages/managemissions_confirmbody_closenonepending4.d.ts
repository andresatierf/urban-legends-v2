export { managemissions_confirmbody_closenonepending4 as "manageMissions.confirmBody.closeNonePending" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Confirmbody_Closenonepending4Inputs = {};
/**
* | output |
* | --- |
* | "Teams can no longer claim it. No claims are pending review." |
*
* @param {Managemissions_Confirmbody_Closenonepending4Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_confirmbody_closenonepending4: ((inputs?: Managemissions_Confirmbody_Closenonepending4Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Confirmbody_Closenonepending4Inputs, {
    locale?: "en" | "pt";
}, {}>;
