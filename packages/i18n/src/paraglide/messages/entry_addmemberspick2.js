/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Addmemberspick2Inputs */

const en_entry_addmemberspick2 = /** @type {(inputs: Entry_Addmemberspick2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Pick at least one Teammate.`)
};

const pt_entry_addmemberspick2 = /** @type {(inputs: Entry_Addmemberspick2Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Escolhe pelo menos um colega de equipa.`)
};

/**
* | output |
* | --- |
* | "Pick at least one Teammate." |
*
* @param {Entry_Addmemberspick2Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_addmemberspick2 = /** @type {((inputs?: Entry_Addmemberspick2Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Addmemberspick2Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_addmemberspick2(inputs)
	return en_entry_addmemberspick2(inputs)
});
export { entry_addmemberspick2 as "entry.addMembersPick" }