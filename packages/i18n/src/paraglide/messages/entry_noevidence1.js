/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Noevidence1Inputs */

const en_entry_noevidence1 = /** @type {(inputs: Entry_Noevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`No evidence yet.`)
};

const pt_entry_noevidence1 = /** @type {(inputs: Entry_Noevidence1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Ainda sem provas.`)
};

/**
* | output |
* | --- |
* | "No evidence yet." |
*
* @param {Entry_Noevidence1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_noevidence1 = /** @type {((inputs?: Entry_Noevidence1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Noevidence1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_noevidence1(inputs)
	return en_entry_noevidence1(inputs)
});
export { entry_noevidence1 as "entry.noEvidence" }