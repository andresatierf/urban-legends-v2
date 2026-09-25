export { session_signedinas2 as "session.signedInAs" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Session_Signedinas2Inputs = {
    name: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "Signed in as {name}" |
*
* @param {Session_Signedinas2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const session_signedinas2: ((inputs: Session_Signedinas2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Session_Signedinas2Inputs, {
    locale?: "en" | "pt";
}, {}>;
