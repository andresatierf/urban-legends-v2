export { teams_rejectname1 as "teams.rejectName" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Rejectname1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Reject {name}" |
*
* @param {Teams_Rejectname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_rejectname1: ((inputs: Teams_Rejectname1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Rejectname1Inputs, {
    locale?: "en" | "pt";
}, {}>;
