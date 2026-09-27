export { error_alreadyonteam2 as "error.alreadyOnTeam" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Error_Alreadyonteam2Inputs = {};
/**
* | output |
* | --- |
* | "You're already on a team in this competition." |
*
* @param {Error_Alreadyonteam2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const error_alreadyonteam2: ((inputs?: Error_Alreadyonteam2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Error_Alreadyonteam2Inputs, {
    locale?: "en" | "pt";
}, {}>;
