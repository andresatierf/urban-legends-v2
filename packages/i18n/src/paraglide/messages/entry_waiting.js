/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_WaitingInputs */

const en_entry_waiting = /** @type {(inputs: Entry_WaitingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Waiting`)
};

const pt_entry_waiting = /** @type {(inputs: Entry_WaitingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Por confirmar`)
};

/**
* | output |
* | --- |
* | "Waiting" |
*
* @param {Entry_WaitingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_waiting = /** @type {((inputs?: Entry_WaitingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_WaitingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_waiting(inputs)
	return en_entry_waiting(inputs)
});
export { entry_waiting as "entry.waiting" }