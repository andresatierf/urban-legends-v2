/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Emptybody1Inputs */

const en_entry_emptybody1 = /** @type {(inputs: Entry_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries your team records show up here.`)
};

const pt_entry_emptybody1 = /** @type {(inputs: Entry_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os registos da tua equipa aparecem aqui.`)
};

/**
* | output |
* | --- |
* | "Entries your team records show up here." |
*
* @param {Entry_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_emptybody1 = /** @type {((inputs?: Entry_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_emptybody1(inputs)
	return en_entry_emptybody1(inputs)
});
export { entry_emptybody1 as "entry.emptyBody" }