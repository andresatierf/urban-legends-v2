export { teams_role_captain as "teams.role.captain" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Role_CaptainInputs = {};
/**
* | output |
* | --- |
* | "Captain" |
*
* @param {Teams_Role_CaptainInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_role_captain: ((inputs?: Teams_Role_CaptainInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Role_CaptainInputs, {
    locale?: "en" | "pt";
}, {}>;
