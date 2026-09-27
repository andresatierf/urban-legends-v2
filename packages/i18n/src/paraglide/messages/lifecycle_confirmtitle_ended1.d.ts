export { lifecycle_confirmtitle_ended1 as "lifecycle.confirmTitle.ended" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Confirmtitle_Ended1Inputs = {};
/**
* | output |
* | --- |
* | "End the competition?" |
*
* @param {Lifecycle_Confirmtitle_Ended1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_confirmtitle_ended1: ((inputs?: Lifecycle_Confirmtitle_Ended1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Confirmtitle_Ended1Inputs, {
    locale?: "en" | "pt";
}, {}>;
