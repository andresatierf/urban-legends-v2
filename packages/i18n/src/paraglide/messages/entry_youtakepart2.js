/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Youtakepart2Inputs */

const en_entry_youtakepart2 = /** @type {(inputs: Entry_Youtakepart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You record this Entry, so you take part in it.`)
};

const pt_entry_youtakepart2 = /** @type {(inputs: Entry_Youtakepart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Fazes este registo, por isso participas nele.`)
};

/**
* | output |
* | --- |
* | "You record this Entry, so you take part in it." |
*
* @param {Entry_Youtakepart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_youtakepart2 = /** @type {((inputs?: Entry_Youtakepart2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Youtakepart2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_youtakepart2(inputs)
	return en_entry_youtakepart2(inputs)
});
export { entry_youtakepart2 as "entry.youTakePart" }