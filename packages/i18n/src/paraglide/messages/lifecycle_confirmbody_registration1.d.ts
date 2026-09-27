export { lifecycle_confirmbody_registration1 as "lifecycle.confirmBody.registration" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Confirmbody_Registration1Inputs = {};
/**
* | output |
* | --- |
* | "Spectators can create and join Teams until the competition starts." |
*
* @param {Lifecycle_Confirmbody_Registration1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_confirmbody_registration1: ((inputs?: Lifecycle_Confirmbody_Registration1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Confirmbody_Registration1Inputs, {
    locale?: "en" | "pt";
}, {}>;
