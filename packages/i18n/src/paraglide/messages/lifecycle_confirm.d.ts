export { lifecycle_confirm as "lifecycle.confirm" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Lifecycle_ConfirmInputs = {};
/**
* | output |
* | --- |
* | "Confirm" |
*
* @param {Lifecycle_ConfirmInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const lifecycle_confirm: ((inputs?: Lifecycle_ConfirmInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Lifecycle_ConfirmInputs, {
    locale?: "en" | "pt";
}, {}>;
