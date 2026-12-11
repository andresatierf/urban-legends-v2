/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Entry_Group_DoneInputs */

const en_entry_group_done = /** @type {(inputs: Entry_Group_DoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Done`)
};

const pt_entry_group_done = /** @type {(inputs: Entry_Group_DoneInputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Concluídos`)
};

/**
* | output |
* | --- |
* | "Done" |
*
* @param {Entry_Group_DoneInputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const entry_group_done = /** @type {((inputs?: Entry_Group_DoneInputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Entry_Group_DoneInputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_entry_group_done(inputs)
	return en_entry_group_done(inputs)
});
export { entry_group_done as "entry.group.done" }