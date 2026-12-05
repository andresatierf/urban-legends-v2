export { managemissions_confirmbody_close2 as "manageMissions.confirmBody.close" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Managemissions_Confirmbody_Close2Inputs = {
    count: NonNullable<unknown>;
};
/**
* | countPlural | output |
* | --- | --- |
* | "one" | "Teams can no longer claim it. {count} claim is still pending review." |
* | "other" | "Teams can no longer claim it. {count} claims are still pending review." |
*
* @param {Managemissions_Confirmbody_Close2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const managemissions_confirmbody_close2: ((inputs: Managemissions_Confirmbody_Close2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Managemissions_Confirmbody_Close2Inputs, {
    locale?: "en" | "pt";
}, {}>;
