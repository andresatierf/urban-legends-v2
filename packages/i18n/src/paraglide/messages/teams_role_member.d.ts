export { teams_role_member as "teams.role.member" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Role_MemberInputs = {};
/**
* | output |
* | --- |
* | "Member" |
*
* @param {Teams_Role_MemberInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_role_member: ((inputs?: Teams_Role_MemberInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Role_MemberInputs, {
    locale?: "en" | "pt";
}, {}>;
