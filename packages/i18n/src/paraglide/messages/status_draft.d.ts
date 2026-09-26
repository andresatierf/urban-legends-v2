export { status_draft as "status.draft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Status_DraftInputs = {};
/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Status_DraftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const status_draft: ((inputs?: Status_DraftInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Status_DraftInputs, {
    locale?: "en" | "pt";
}, {}>;
