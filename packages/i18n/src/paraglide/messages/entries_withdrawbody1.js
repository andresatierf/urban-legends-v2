/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_Withdrawbody1Inputs */

const en_entries_withdrawbody1 = /** @type {(inputs: Entries_Withdrawbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You come off the roster and aren't asked to fulfil any more.`)
};

const pt_entries_withdrawbody1 = /** @type {(inputs: Entries_Withdrawbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sais dos participantes e deixas de ter de cumprir a tua parte.`)
};

/**
* | output |
* | --- |
* | "You come off the roster and aren't asked to fulfil any more." |
*
* @param {Entries_Withdrawbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_withdrawbody1 = /** @type {((inputs?: Entries_Withdrawbody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Withdrawbody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_withdrawbody1(inputs)
	return en_entries_withdrawbody1(inputs)
});
export { entries_withdrawbody1 as "entries.withdrawBody" }