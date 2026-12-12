/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Whatreason1Inputs */

const en_entry_whatreason1 = /** @type {(inputs: Entry_Whatreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`The Tier it counts for, and anything a Reviewer should know.`)
};

const pt_entry_whatreason1 = /** @type {(inputs: Entry_Whatreason1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`O escalão a que conta, e o que um revisor deve saber.`)
};

/**
* | output |
* | --- |
* | "The Tier it counts for, and anything a Reviewer should know." |
*
* @param {Entry_Whatreason1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_whatreason1 = /** @type {((inputs?: Entry_Whatreason1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Whatreason1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_whatreason1(inputs)
	return en_entry_whatreason1(inputs)
});
export { entry_whatreason1 as "entry.whatReason" }