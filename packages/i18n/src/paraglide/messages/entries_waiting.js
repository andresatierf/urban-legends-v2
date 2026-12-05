/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entries_WaitingInputs */

const en_entries_waiting = /** @type {(inputs: Entries_WaitingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Waiting`)
};

const pt_entries_waiting = /** @type {(inputs: Entries_WaitingInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Por completar`)
};

/**
* | output |
* | --- |
* | "Waiting" |
*
* @param {Entries_WaitingInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_waiting = /** @type {((inputs?: Entries_WaitingInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_WaitingInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_waiting(inputs)
	return en_entries_waiting(inputs)
});
export { entries_waiting as "entries.waiting" }