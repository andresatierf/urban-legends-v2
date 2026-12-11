/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Whenreason1Inputs */

const en_entry_whenreason1 = /** @type {(inputs: Entry_Whenreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The day and time it happened.`)
};

const pt_entry_whenreason1 = /** @type {(inputs: Entry_Whenreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O dia e a hora em que aconteceu.`)
};

/**
* | output |
* | --- |
* | "The day and time it happened." |
*
* @param {Entry_Whenreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_whenreason1 = /** @type {((inputs?: Entry_Whenreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Whenreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_whenreason1(inputs)
	return en_entry_whenreason1(inputs)
});
export { entry_whenreason1 as "entry.whenReason" }