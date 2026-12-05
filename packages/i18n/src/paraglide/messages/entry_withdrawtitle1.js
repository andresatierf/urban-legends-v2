/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Withdrawtitle1Inputs */

const en_entry_withdrawtitle1 = /** @type {(inputs: Entry_Withdrawtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Withdraw from this entry?`)
};

const pt_entry_withdrawtitle1 = /** @type {(inputs: Entry_Withdrawtitle1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Desistir deste registo?`)
};

/**
* | output |
* | --- |
* | "Withdraw from this entry?" |
*
* @param {Entry_Withdrawtitle1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_withdrawtitle1 = /** @type {((inputs?: Entry_Withdrawtitle1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Withdrawtitle1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_withdrawtitle1(inputs)
	return en_entry_withdrawtitle1(inputs)
});
export { entry_withdrawtitle1 as "entry.withdrawTitle" }