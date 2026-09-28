export { teams_leave as "teams.leave" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_LeaveInputs = {};
/**
* | output |
* | --- |
* | "Leave team" |
*
* @param {Teams_LeaveInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_leave: ((inputs?: Teams_LeaveInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_LeaveInputs, {
    locale?: "en" | "pt";
}, {}>;
