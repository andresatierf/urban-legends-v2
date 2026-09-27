export { lifecycle_status as "lifecycle.status" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_StatusInputs = {};
/**
* | output |
* | --- |
* | "Status" |
*
* @param {Lifecycle_StatusInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_status: ((inputs?: Lifecycle_StatusInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_StatusInputs, {
    locale?: "en" | "pt";
}, {}>;
