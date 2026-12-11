export { teams_requesttojoinnamed3 as "teams.requestToJoinNamed" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Requesttojoinnamed3Inputs = {
    team: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Request to join {team}" |
*
* @param {Teams_Requesttojoinnamed3Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_requesttojoinnamed3: ((inputs: Teams_Requesttojoinnamed3Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Requesttojoinnamed3Inputs, {
    locale?: "en" | "pt";
}, {}>;
