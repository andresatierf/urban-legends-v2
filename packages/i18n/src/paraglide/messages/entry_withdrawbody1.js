/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Withdrawbody1Inputs */

const en_entry_withdrawbody1 = /** @type {(inputs: Entry_Withdrawbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`You come off the roster and aren't asked to confirm your part any more.`)
};

const pt_entry_withdrawbody1 = /** @type {(inputs: Entry_Withdrawbody1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Sais dos participantes e deixas de ter de confirmar a tua parte.`)
};

/**
* | output |
* | --- |
* | "You come off the roster and aren't asked to confirm your part any more." |
*
* @param {Entry_Withdrawbody1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_withdrawbody1 = /** @type {((inputs?: Entry_Withdrawbody1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Withdrawbody1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_withdrawbody1(inputs)
	return en_entry_withdrawbody1(inputs)
});
export { entry_withdrawbody1 as "entry.withdrawBody" }