export { competition_status_draft as "competition.status.draft" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Competition_Status_DraftInputs = {};
/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Competition_Status_DraftInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const competition_status_draft: ((inputs?: Competition_Status_DraftInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Competition_Status_DraftInputs, {
    locale?: "en" | "pt";
}, {}>;
