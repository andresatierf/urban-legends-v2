export { lifecycle_savedetails1 as "lifecycle.saveDetails" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Savedetails1Inputs = {};
/**
* | output |
* | --- |
* | "Save details" |
*
* @param {Lifecycle_Savedetails1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_savedetails1: ((inputs?: Lifecycle_Savedetails1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Savedetails1Inputs, {
    locale?: "en" | "pt";
}, {}>;
