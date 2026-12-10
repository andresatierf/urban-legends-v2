export { page_title as "page.title" };
export type LocalizedString = import("../runtime.js").LocalizedString;
export type Page_TitleInputs = {
    page: NonNullable<unknown>;
    competition: NonNullable<unknown>;
};
/**
* | output |
* | --- |
* | "{page} · {competition} · Urban Legends" |
*
* @param {Page_TitleInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
declare const page_title: ((inputs: Page_TitleInputs, options?: {
    locale?: "en" | "pt";
}) => LocalizedString) & import("../runtime.js").MessageMetadata<Page_TitleInputs, {
    locale?: "en" | "pt";
}, {}>;
