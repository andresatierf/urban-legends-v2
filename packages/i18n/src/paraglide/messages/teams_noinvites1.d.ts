export { teams_noinvites1 as "teams.noInvites" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Noinvites1Inputs = {};
/**
* | output |
* | --- |
* | "No invites are waiting for an answer." |
*
* @param {Teams_Noinvites1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_noinvites1: ((inputs?: Teams_Noinvites1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Noinvites1Inputs, {
    locale?: "en" | "pt";
}, {}>;
