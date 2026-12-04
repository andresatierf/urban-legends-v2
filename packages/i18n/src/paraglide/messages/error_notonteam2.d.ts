export { error_notonteam2 as "error.notOnTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Notonteam2Inputs = {};
/**
* | output |
* | --- |
* | "That user has never been on this team." |
*
* @param {Error_Notonteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_notonteam2: ((inputs?: Error_Notonteam2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Notonteam2Inputs, {
    locale?: "en" | "pt";
}, {}>;
