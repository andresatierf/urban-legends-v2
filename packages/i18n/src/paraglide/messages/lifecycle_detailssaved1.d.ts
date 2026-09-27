export { lifecycle_detailssaved1 as "lifecycle.detailsSaved" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Detailssaved1Inputs = {};
/**
* | output |
* | --- |
* | "Details saved." |
*
* @param {Lifecycle_Detailssaved1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_detailssaved1: ((inputs?: Lifecycle_Detailssaved1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Detailssaved1Inputs, {
    locale?: "en" | "pt";
}, {}>;
