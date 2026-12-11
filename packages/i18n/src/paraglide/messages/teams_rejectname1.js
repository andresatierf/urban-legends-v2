/* eslint-disable */
import { getLocale, experimentalStaticLocale } from '../runtime.js';

/** @typedef {import('../runtime.js').LocalizedString} LocalizedString */

/** @typedef {{ name: NonNullable<unknown> }} Teams_Rejectname1Inputs */

const en_teams_rejectname1 = /** @type {(inputs: Teams_Rejectname1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Reject ${i?.name}`)
};

const pt_teams_rejectname1 = /** @type {(inputs: Teams_Rejectname1Inputs) => LocalizedString} */ (i) => {
	return /** @type {LocalizedString} */ (`Rejeitar ${i?.name}`)
};

/**
* | output |
* | --- |
* | "Reject {name}" |
*
* @param {Teams_Rejectname1Inputs} inputs
* @param {{ locale?: "en" | "pt" }} options
* @returns {LocalizedString}
*/
const teams_rejectname1 = /** @type {((inputs: Teams_Rejectname1Inputs, options?: { locale?: "en" | "pt" }) => LocalizedString) & import('../runtime.js').MessageMetadata<Teams_Rejectname1Inputs, { locale?: "en" | "pt" }, {}>} */ ((inputs, options = {}) => {
	const locale = experimentalStaticLocale ?? options.locale ?? getLocale()
	if (locale === "pt") return pt_teams_rejectname1(inputs)
	return en_teams_rejectname1(inputs)
});
export { teams_rejectname1 as "teams.rejectName" }