export { teams_removemember1 as "teams.removeMember" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Removemember1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Remove {name}" |
*
* @param {Teams_Removemember1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_removemember1: ((inputs: Teams_Removemember1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Removemember1Inputs, {
    locale?: "en" | "pt";
}, {}>;
