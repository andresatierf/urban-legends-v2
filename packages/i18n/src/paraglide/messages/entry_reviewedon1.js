/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Entry_Reviewedon1Inputs */

const en_entry_reviewedon1 = /** @type {(inputs: Entry_Reviewedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reviewed on ${i?.date}`)
};

const pt_entry_reviewedon1 = /** @type {(inputs: Entry_Reviewedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Revisto a ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Reviewed on {date}" |
*
* @param {Entry_Reviewedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_reviewedon1 = /** @type {((inputs: Entry_Reviewedon1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Reviewedon1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_reviewedon1(inputs)
	return en_entry_reviewedon1(inputs)
});
export { entry_reviewedon1 as "entry.reviewedOn" }