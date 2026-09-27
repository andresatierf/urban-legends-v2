export { lifecycle_confirmbody_ended1 as "lifecycle.confirmBody.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Confirmbody_Ended1Inputs = {};
/**
* | output |
* | --- |
* | "Scoring stops and the competition becomes read-only. This can't be undone." |
*
* @param {Lifecycle_Confirmbody_Ended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_confirmbody_ended1: ((inputs?: Lifecycle_Confirmbody_Ended1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Confirmbody_Ended1Inputs, {
    locale?: "en" | "pt";
}, {}>;
