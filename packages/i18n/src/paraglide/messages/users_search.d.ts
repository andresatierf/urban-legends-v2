export { users_search as "users.search" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Users_SearchInputs = {};
/**
* | output |
* | --- |
* | "Search by name or email" |
*
* @param {Users_SearchInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const users_search: ((inputs?: Users_SearchInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Users_SearchInputs, {
    locale?: "en" | "pt";
}, {}>;
