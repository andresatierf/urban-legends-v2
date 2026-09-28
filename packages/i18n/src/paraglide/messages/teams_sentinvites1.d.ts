export { teams_sentinvites1 as "teams.sentInvites" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Teams_Sentinvites1Inputs = {};
/**
* | output |
* | --- |
* | "Sent invites" |
*
* @param {Teams_Sentinvites1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const teams_sentinvites1: ((inputs?: Teams_Sentinvites1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Teams_Sentinvites1Inputs, {
    locale?: "en" | "pt";
}, {}>;
