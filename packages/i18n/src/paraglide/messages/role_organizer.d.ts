export { role_organizer as "role.organizer" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Role_OrganizerInputs = {};
/**
* | output |
* | --- |
* | "Organizer" |
*
* @param {Role_OrganizerInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const role_organizer: ((inputs?: Role_OrganizerInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Role_OrganizerInputs, {
    locale?: "en" | "pt";
}, {}>;
