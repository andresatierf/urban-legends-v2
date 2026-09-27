export { lifecycle_confirmtitle_registration1 as "lifecycle.confirmTitle.registration" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Confirmtitle_Registration1Inputs = {};
/**
* | output |
* | --- |
* | "Open registration?" |
*
* @param {Lifecycle_Confirmtitle_Registration1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_confirmtitle_registration1: ((inputs?: Lifecycle_Confirmtitle_Registration1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Confirmtitle_Registration1Inputs, {
    locale?: "en" | "pt";
}, {}>;
