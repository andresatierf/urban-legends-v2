export { teams_rejectrequestfrom2 as "teams.rejectRequestFrom" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Rejectrequestfrom2Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Reject request from {name}" |
*
* @param {Teams_Rejectrequestfrom2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_rejectrequestfrom2: ((inputs: Teams_Rejectrequestfrom2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Rejectrequestfrom2Inputs, {
    locale?: "en" | "pt";
}, {}>;
