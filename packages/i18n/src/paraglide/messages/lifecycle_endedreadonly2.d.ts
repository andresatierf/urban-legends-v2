export { lifecycle_endedreadonly2 as "lifecycle.endedReadOnly" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_Endedreadonly2Inputs = {};
/**
* | output |
* | --- |
* | "This competition has ended, so its details can no longer change." |
*
* @param {Lifecycle_Endedreadonly2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_endedreadonly2: ((inputs?: Lifecycle_Endedreadonly2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_Endedreadonly2Inputs, {
    locale?: "en" | "pt";
}, {}>;
