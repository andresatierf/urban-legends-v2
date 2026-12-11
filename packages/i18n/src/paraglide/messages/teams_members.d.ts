export { teams_members as "teams.members" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_MembersInputs = {};
/**
* | output |
* | --- |
* | "Members" |
*
* @param {Teams_MembersInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_members: ((inputs?: Teams_MembersInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_MembersInputs, {
    locale?: "en" | "pt";
}, {}>;
