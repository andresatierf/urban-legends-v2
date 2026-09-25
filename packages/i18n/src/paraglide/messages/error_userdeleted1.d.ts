export { error_userdeleted1 as "error.userDeleted" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Userdeleted1Inputs = {};
/**
* | output |
* | --- |
* | "This account no longer exists." |
*
* @param {Error_Userdeleted1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_userdeleted1: ((inputs?: Error_Userdeleted1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Userdeleted1Inputs, {
    locale?: "en" | "pt";
}, {}>;
