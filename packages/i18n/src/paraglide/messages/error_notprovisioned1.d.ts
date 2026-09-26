export { error_notprovisioned1 as "error.notProvisioned" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Notprovisioned1Inputs = {};
/**
* | output |
* | --- |
* | "Your account is still being set up. Try again in a moment." |
*
* @param {Error_Notprovisioned1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_notprovisioned1: ((inputs?: Error_Notprovisioned1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Notprovisioned1Inputs, {
    locale?: "en" | "pt";
}, {}>;
