export { lifecycle_confirmtitle_active1 as "lifecycle.confirmTitle.active" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Confirmtitle_Active1Inputs = {};
/**
* | output |
* | --- |
* | "Start the competition?" |
*
* @param {Lifecycle_Confirmtitle_Active1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_confirmtitle_active1: ((inputs?: Lifecycle_Confirmtitle_Active1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Confirmtitle_Active1Inputs, {
    locale?: "en" | "pt";
}, {}>;
