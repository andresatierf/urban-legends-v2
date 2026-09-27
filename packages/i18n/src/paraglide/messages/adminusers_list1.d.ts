export { adminusers_list1 as "adminUsers.list" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Adminusers_List1Inputs = {};
/**
* | output |
* | --- |
* | "Users" |
*
* @param {Adminusers_List1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const adminusers_list1: ((inputs?: Adminusers_List1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Adminusers_List1Inputs, {
    locale?: "en" | "pt";
}, {}>;
