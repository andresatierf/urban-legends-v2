/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Withdrawtitle1Inputs */

const en_entries_withdrawtitle1 = /** @type {(inputs: Entries_Withdrawtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdraw from this entry?`)
};

const pt_entries_withdrawtitle1 = /** @type {(inputs: Entries_Withdrawtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Desistir deste registo?`)
};

/**
* | output |
* | --- |
* | "Withdraw from this entry?" |
*
* @param {Entries_Withdrawtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_withdrawtitle1 = /** @type {((inputs?: Entries_Withdrawtitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Withdrawtitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_withdrawtitle1(inputs)
	return en_entries_withdrawtitle1(inputs)
});
export { entries_withdrawtitle1 as "entries.withdrawTitle" }