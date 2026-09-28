export { teams_disbandtitle1 as "teams.disbandTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Disbandtitle1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Leave and disband {name}?" |
*
* @param {Teams_Disbandtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_disbandtitle1: ((inputs: Teams_Disbandtitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Disbandtitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
