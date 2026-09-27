export { lifecycle_details as "lifecycle.details" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_DetailsInputs = {};
/**
* | output |
* | --- |
* | "Details" |
*
* @param {Lifecycle_DetailsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_details: ((inputs?: Lifecycle_DetailsInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_DetailsInputs, {
    locale?: "en" | "pt";
}, {}>;
