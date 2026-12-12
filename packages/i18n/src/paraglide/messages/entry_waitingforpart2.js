/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Waitingforpart2Inputs */

const en_entry_waitingforpart2 = /** @type {(inputs: Entry_Waitingforpart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Waiting for their part`)
};

const pt_entry_waitingforpart2 = /** @type {(inputs: Entry_Waitingforpart2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`À espera da sua parte`)
};

/**
* | output |
* | --- |
* | "Waiting for their part" |
*
* @param {Entry_Waitingforpart2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_waitingforpart2 = /** @type {((inputs?: Entry_Waitingforpart2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Waitingforpart2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_waitingforpart2(inputs)
	return en_entry_waitingforpart2(inputs)
});
export { entry_waitingforpart2 as "entry.waitingForPart" }