/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Showmore1Inputs */

const en_entries_showmore1 = /** @type {(inputs: Entries_Showmore1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Show more`)
};

const pt_entries_showmore1 = /** @type {(inputs: Entries_Showmore1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Mostrar mais`)
};

/**
* | output |
* | --- |
* | "Show more" |
*
* @param {Entries_Showmore1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_showmore1 = /** @type {((inputs?: Entries_Showmore1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Showmore1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_showmore1(inputs)
	return en_entries_showmore1(inputs)
});
export { entries_showmore1 as "entries.showMore" }