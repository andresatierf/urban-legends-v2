export { session_codesentto2 as "session.codeSentTo" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Codesentto2Inputs = {
    email: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "We sent a code to {email}" |
*
* @param {Session_Codesentto2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_codesentto2: ((inputs: Session_Codesentto2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Codesentto2Inputs, {
    locale?: "en" | "pt";
}, {}>;
