/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ date: NonNullable<unknown> }} Teams_Deletedon1Inputs */

const en_teams_deletedon1 = /** @type {(inputs: Teams_Deletedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Deleted on ${i?.date}`)
};

const pt_teams_deletedon1 = /** @type {(inputs: Teams_Deletedon1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Eliminada a ${i?.date}`)
};

/**
* | output |
* | --- |
* | "Deleted on {date}" |
*
* @param {Teams_Deletedon1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_deletedon1 = /** @type {((inputs: Teams_Deletedon1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Deletedon1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_deletedon1(inputs)
	return en_teams_deletedon1(inputs)
});
export { teams_deletedon1 as "teams.deletedOn" }