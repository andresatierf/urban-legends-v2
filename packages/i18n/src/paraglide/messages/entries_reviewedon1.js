/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Entries_Reviewedon1Inputs */

const en_entries_reviewedon1 = /** @type {(inputs: Entries_Reviewedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reviewed on ${i?.date}`)
};

const pt_entries_reviewedon1 = /** @type {(inputs: Entries_Reviewedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Revisto a ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Reviewed on {date}" |
*
* @param {Entries_Reviewedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entries_reviewedon1 = /** @type {((inputs: Entries_Reviewedon1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entries_Reviewedon1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entries_reviewedon1(inputs)
	return en_entries_reviewedon1(inputs)
});
export { entries_reviewedon1 as "entries.reviewedOn" }