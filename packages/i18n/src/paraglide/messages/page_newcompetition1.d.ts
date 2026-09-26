export { page_newcompetition1 as "page.newCompetition" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Page_Newcompetition1Inputs = {};
/**
* | output |
* | --- |
* | "New competition" |
*
* @param {Page_Newcompetition1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const page_newcompetition1: ((inputs?: Page_Newcompetition1Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Page_Newcompetition1Inputs, {
    locale?: "en" | "pt";
}, {}>;
