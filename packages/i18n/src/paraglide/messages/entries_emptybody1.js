/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Emptybody1Inputs */

const en_entries_emptybody1 = /** @type {(inputs: Entries_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Entries your team records will show up here.`)
};

const pt_entries_emptybody1 = /** @type {(inputs: Entries_Emptybody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Os registos da tua equipa aparecem aqui.`)
};

/**
* | output |
* | --- |
* | "Entries your team records will show up here." |
*
* @param {Entries_Emptybody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_emptybody1 = /** @type {((inputs?: Entries_Emptybody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Emptybody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_emptybody1(inputs)
	return en_entries_emptybody1(inputs)
});
export { entries_emptybody1 as "entries.emptyBody" }