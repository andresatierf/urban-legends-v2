export { page_titlenocompetition2 as "page.titleNoCompetition" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Page_Titlenocompetition2Inputs = {
    page: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{page} · Urban Legends" |
*
* @param {Page_Titlenocompetition2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const page_titlenocompetition2: ((inputs: Page_Titlenocompetition2Inputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Page_Titlenocompetition2Inputs, {
    locale?: "en" | "pt";
}, {}>;
