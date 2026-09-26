export { status_active as "status.active" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Status_ActiveInputs = {};
/**
* | output |
* | --- |
* | "Active" |
*
* @param {Status_ActiveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const status_active: ((inputs?: Status_ActiveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Status_ActiveInputs, {
    locale?: "en" | "pt";
}, {}>;
