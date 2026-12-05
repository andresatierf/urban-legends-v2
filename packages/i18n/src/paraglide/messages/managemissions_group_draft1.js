/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{}} Managemissions_Group_Draft1Inputs */

const en_managemissions_group_draft1 = /** @type {(inputs: Managemissions_Group_Draft1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Draft`)
};

const pt_managemissions_group_draft1 = /** @type {(inputs: Managemissions_Group_Draft1Inputs) => LocalizedString} */ () => {
	return /** @type {LocalizedString} */ (`Rascunho`)
};

/**
* | output |
* | --- |
* | "Draft" |
*
* @param {Managemissions_Group_Draft1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const managemissions_group_draft1 = /** @type {((inputs?: Managemissions_Group_Draft1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Managemissions_Group_Draft1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs = {}, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_managemissions_group_draft1(inputs)
	return en_managemissions_group_draft1(inputs)
});
export { managemissions_group_draft1 as "manageMissions.group.draft" }