export { teams_requesttitle1 as "teams.requestTitle" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Requesttitle1Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Ask to join {name}" |
*
* @param {Teams_Requesttitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_requesttitle1: ((inputs: Teams_Requesttitle1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Requesttitle1Inputs, {
    locale?: "en" | "pt";
}, {}>;
