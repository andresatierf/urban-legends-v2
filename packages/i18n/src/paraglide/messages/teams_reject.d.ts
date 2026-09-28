export { teams_reject as "teams.reject" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_RejectInputs = {};
/**
* | output |
* | --- |
* | "Reject" |
*
* @param {Teams_RejectInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_reject: ((inputs?: Teams_RejectInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_RejectInputs, {
    locale?: "en" | "pt";
}, {}>;
