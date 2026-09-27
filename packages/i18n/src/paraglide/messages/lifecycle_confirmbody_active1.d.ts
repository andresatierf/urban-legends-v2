export { lifecycle_confirmbody_active1 as "lifecycle.confirmBody.active" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Confirmbody_Active1Inputs = {};
/**
* | output |
* | --- |
* | "Registration closes: pending join requests and invites are cancelled, and every Team member hears the competition has started. This can't be undone." |
*
* @param {Lifecycle_Confirmbody_Active1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_confirmbody_active1: ((inputs?: Lifecycle_Confirmbody_Active1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Confirmbody_Active1Inputs, {
    locale?: "en" | "pt";
}, {}>;
