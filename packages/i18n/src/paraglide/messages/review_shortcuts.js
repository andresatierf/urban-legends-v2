/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Review_ShortcutsInputs */

const en_review_shortcuts = /** @type {(inputs: Review_ShortcutsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Keyboard shortcuts`)
};

const pt_review_shortcuts = /** @type {(inputs: Review_ShortcutsInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Atalhos de teclado`)
};

/**
* | output |
* | --- |
* | "Keyboard shortcuts" |
*
* @param {Review_ShortcutsInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const review_shortcuts = /** @type {((inputs?: Review_ShortcutsInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Review_ShortcutsInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_review_shortcuts(inputs)
	return en_review_shortcuts(inputs)
});
export { review_shortcuts as "review.shortcuts" }