export { user_deleted as "user.deleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type User_DeletedInputs = {};
/**
* | output |
* | --- |
* | "Deleted user" |
*
* @param {User_DeletedInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const user_deleted: ((inputs?: User_DeletedInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<User_DeletedInputs, {
    locale?: "en" | "pt";
}, {}>;
