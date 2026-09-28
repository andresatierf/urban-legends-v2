export { teams_leavetitle1 as "teams.leaveTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Leavetitle1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Leave {name}?" |
*
* @param {Teams_Leavetitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_leavetitle1: ((inputs: Teams_Leavetitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Leavetitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
